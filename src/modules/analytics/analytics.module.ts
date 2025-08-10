import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Wallet } from '../wallets/entities/wallet.entity';
import { WalletTransaction } from '../wallets/entities/wallet-transaction.entity';
import { CryptoPriceService } from '../wallets/services/crypto-price.service';

@Module({
  imports: [TypeOrmModule.forFeature([Wallet, WalletTransaction])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, CryptoPriceService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {} 