import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Wallet, WalletType, WalletStatus } from './entities/wallet.entity';
import { CreateWalletDto } from './dto/create-wallet.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';
import { CryptoPriceService } from './services/crypto-price.service';
import { 
  WalletWithPrice, 
  PortfolioItem, 
  WalletStats, 
  WalletBalance, 
  PortfolioValue 
} from './types/wallet.types';

@Injectable()
export class WalletsService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    private readonly cryptoPriceService: CryptoPriceService,
  ) {}

  async createWallet(createWalletDto: CreateWalletDto, userId: number): Promise<Wallet> {
    const wallet = this.walletRepository.create({
      ...createWalletDto,
      userId,
    });

    // Si es la primera wallet del usuario, marcarla como default
    const existingWallets = await this.walletRepository.count({ where: { userId } });
    if (existingWallets === 0) {
      wallet.isDefault = true;
    }

    return this.walletRepository.save(wallet);
  }

  async findAllWallets(userId: number): Promise<WalletWithPrice[]> {
    const wallets = await this.walletRepository.find({
      where: { userId, status: WalletStatus.ACTIVE },
      order: { isDefault: 'DESC', createdAt: 'ASC' },
    });

    // Obtener precios actuales para cada wallet
    const walletsWithPrices = await Promise.all(
      wallets.map(async (wallet) => {
        const price = await this.cryptoPriceService.getCryptoPrice(wallet.currency);
        return {
          ...wallet,
          currentPrice: price?.current_price || 0,
          priceChange24h: price?.price_change_percentage_24h || 0,
        };
      })
    );

    return walletsWithPrices;
  }

  async findWalletById(id: number, userId: number): Promise<WalletWithPrice> {
    const wallet = await this.walletRepository.findOne({
      where: { id, userId },
      relations: ['transactions'],
    });

    if (!wallet) {
      throw new NotFoundException('Wallet no encontrada');
    }

    // Obtener precio actual
    const price = await this.cryptoPriceService.getCryptoPrice(wallet.currency);
    return {
      ...wallet,
      currentPrice: price?.current_price || 0,
      priceChange24h: price?.price_change_percentage_24h || 0,
    };
  }

  async updateWallet(id: number, updateWalletDto: UpdateWalletDto, userId: number): Promise<Wallet> {
    const wallet = await this.findWalletById(id, userId);
    
    Object.assign(wallet, updateWalletDto);
    return this.walletRepository.save(wallet);
  }

  async deleteWallet(id: number, userId: number): Promise<void> {
    const wallet = await this.findWalletById(id, userId);
    
    if (wallet.isDefault) {
      throw new BadRequestException('No se puede eliminar la wallet por defecto');
    }

    await this.walletRepository.remove(wallet);
  }

  async setDefaultWallet(id: number, userId: number): Promise<Wallet> {
    const wallet = await this.findWalletById(id, userId);
    
    // Remover el flag de default de todas las wallets del usuario
    await this.walletRepository.update(
      { userId },
      { isDefault: false }
    );

    // Establecer la nueva wallet como default
    wallet.isDefault = true;
    return this.walletRepository.save(wallet);
  }

  async getWalletBalance(id: number, userId: number): Promise<WalletBalance> {
    const wallet = await this.findWalletById(id, userId);
    const price = await this.cryptoPriceService.getCryptoPrice(wallet.currency);
    
    const balanceUSD = wallet.balance * (price?.current_price || 0);
    
    return {
      walletId: wallet.id,
      currency: wallet.currency,
      balance: wallet.balance,
      balanceUSD,
      currentPrice: price?.current_price || 0,
      priceChange24h: price?.price_change_percentage_24h || 0,
      lastUpdated: price?.last_updated || new Date().toISOString(),
    };
  }

  async getTotalPortfolioValue(userId: number): Promise<PortfolioValue> {
    const wallets = await this.findAllWallets(userId);
    
    let totalUSD = 0;
    const portfolio: PortfolioItem[] = [];

    for (const wallet of wallets) {
      const price = await this.cryptoPriceService.getCryptoPrice(wallet.currency);
      const balanceUSD = wallet.balance * (price?.current_price || 0);
      totalUSD += balanceUSD;

      portfolio.push({
        walletId: wallet.id,
        name: wallet.name,
        currency: wallet.currency,
        balance: wallet.balance,
        balanceUSD,
        currentPrice: price?.current_price || 0,
        priceChange24h: price?.price_change_percentage_24h || 0,
      });
    }

    return {
      totalUSD,
      portfolio,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getWalletStats(userId: number, days: number = 30): Promise<WalletStats[]> {
    const wallets = await this.findAllWallets(userId);
    const stats: WalletStats[] = [];

    for (const wallet of wallets) {
      const historicalData = await this.cryptoPriceService.getHistoricalPrice(
        wallet.currency,
        days
      );

      if (historicalData && historicalData.prices) {
        const prices = historicalData.prices;
        const firstPrice = prices[0][1];
        const lastPrice = prices[prices.length - 1][1];
        const changePercent = ((lastPrice - firstPrice) / firstPrice) * 100;

        stats.push({
          walletId: wallet.id,
          currency: wallet.currency,
          changePercent,
          historicalPrices: prices,
        });
      }
    }

    return stats;
  }
} 