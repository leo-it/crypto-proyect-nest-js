import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Wallet } from '../wallets/entities/wallet.entity';
import { WalletTransaction, TransactionType } from '../wallets/entities/wallet-transaction.entity';
import { CryptoPriceService } from '../wallets/services/crypto-price.service';

export interface TransactionAnalysisFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  type?: string;
}

export interface ExportReportFilters {
  startDate?: string;
  endDate?: string;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Wallet)
    private walletRepository: Repository<Wallet>,
    @InjectRepository(WalletTransaction)
    private transactionRepository: Repository<WalletTransaction>,
    private cryptoPriceService: CryptoPriceService,
  ) {}

  async getDashboardSummary(userId: number) {
    const wallets = await this.walletRepository.find({
      where: { userId },
      relations: ['transactions'],
    });

    const totalBalance = await this.calculateTotalBalance(wallets);
    const totalTransactions = wallets.reduce((acc, wallet) => acc + wallet.transactions.length, 0);
    const monthlyGrowth = await this.calculateMonthlyGrowth(userId);
    const topWallets = await this.getTopWallets(userId);

    return {
      totalBalance,
      totalTransactions,
      monthlyGrowth,
      topWallets,
      walletsCount: wallets.length,
      lastUpdated: new Date(),
    };
  }

  async getPortfolioPerformance(userId: number, period: string = '30d', walletId?: number) {
    const wallets = walletId 
      ? await this.walletRepository.find({ where: { id: walletId, userId } })
      : await this.walletRepository.find({ where: { userId } });

    const performanceData = await this.calculatePerformanceData(wallets, period);
    
    return {
      period,
      walletId,
      performance: performanceData,
      totalReturn: this.calculateTotalReturn(performanceData),
      volatility: this.calculateVolatility(performanceData),
    };
  }

  async getTransactionsAnalysis(userId: number, filters: TransactionAnalysisFilters) {
    const whereClause: any = { userId };
    
    if (filters.startDate && filters.endDate) {
      whereClause.createdAt = Between(new Date(filters.startDate), new Date(filters.endDate));
    }
    
    if (filters.category) {
      whereClause.category = filters.category;
    }
    
    if (filters.type) {
      whereClause.type = filters.type;
    }

    const transactions = await this.transactionRepository.find({
      where: whereClause,
      order: { createdAt: 'DESC' },
    });

    const analysis = this.analyzeTransactions(transactions);
    
    return {
      filters,
      totalTransactions: transactions.length,
      analysis,
      transactions: transactions.slice(0, 100), // Limitamos a 100 para el frontend
    };
  }

  async getExpenseCategories(userId: number, period: string = '3m') {
    const startDate = this.getStartDateFromPeriod(period);
    
    const transactions = await this.transactionRepository.find({
      where: {
        userId,
        type: TransactionType.SEND,
        createdAt: Between(startDate, new Date()),
      },
    });

    const categories = this.groupTransactionsByCategory(transactions);
    
    return {
      period,
      categories,
      totalExpenses: transactions.reduce((acc, t) => acc + t.amount, 0),
      topCategories: this.getTopCategories(categories, 5),
    };
  }

  async getWalletComparison(userId: number, walletIds?: number[]) {
    const wallets = walletIds && walletIds.length > 0
      ? await this.walletRepository.find({ where: { id: In(walletIds), userId } })
      : await this.walletRepository.find({ where: { userId } });

    const comparison = await Promise.all(
      wallets.map(async (wallet) => {
        const balance = await this.calculateWalletBalance(wallet);
        const performance = await this.calculateWalletPerformance(wallet);
        
        return {
          id: wallet.id,
          name: wallet.name,
          balance,
          performance,
          transactionsCount: wallet.transactions.length,
        };
      })
    );

    return {
      wallets: comparison,
      comparisonMetrics: this.calculateComparisonMetrics(comparison),
    };
  }

  async getCryptoTrends(symbols: string[], period: string = '7d') {
    const trends = await Promise.all(
      symbols.map(async (symbol) => {
        try {
          const days = this.getDaysFromPeriod(period);
          const priceData = await this.cryptoPriceService.getHistoricalPrice(symbol, days);
          
          if (priceData && priceData.prices && priceData.prices.length > 0) {
            const currentPrice = priceData.prices[priceData.prices.length - 1][1];
            const previousPrice = priceData.prices[0][1];
            const priceChange = currentPrice - previousPrice;
            const priceChangePercent = ((priceChange / previousPrice) * 100);
            
            return {
              symbol,
              currentPrice,
              priceChange,
              priceChangePercent,
              volume: 0, // Placeholder - no disponible en la API actual
              marketCap: 0, // Placeholder - no disponible en la API actual
            };
          }
          
          return {
            symbol,
            currentPrice: 0,
            priceChange: 0,
            priceChangePercent: 0,
            volume: 0,
            marketCap: 0,
          };
        } catch (error) {
          return {
            symbol,
            error: 'No se pudo obtener datos para este símbolo',
          };
        }
      })
    );

    return {
      period,
      trends,
      lastUpdated: new Date(),
    };
  }

  async getRevenueAnalysis(userId: number, period: string = '3m') {
    const startDate = this.getStartDateFromPeriod(period);
    
    const transactions = await this.transactionRepository.find({
      where: {
        userId,
        type: TransactionType.RECEIVE,
        createdAt: Between(startDate, new Date()),
      },
    });

    const revenueByMonth = this.groupTransactionsByMonth(transactions);
    const revenueByCategory = this.groupTransactionsByCategory(transactions);
    
    return {
      period,
      totalRevenue: transactions.reduce((acc, t) => acc + t.amount, 0),
      revenueByMonth,
      revenueByCategory,
      averageRevenue: this.calculateAverageRevenue(transactions),
      growthRate: this.calculateGrowthRate(revenueByMonth),
    };
  }

  async getRiskMetrics(userId: number) {
    const wallets = await this.walletRepository.find({
      where: { userId },
      relations: ['transactions'],
    });

    const portfolioValue = await this.calculateTotalBalance(wallets);
    const volatility = await this.calculatePortfolioVolatility(wallets);
    const diversification = this.calculateDiversification(wallets);
    const riskScore = this.calculateRiskScore(volatility, diversification);

    return {
      portfolioValue,
      volatility,
      diversification,
      riskScore,
      riskLevel: this.getRiskLevel(riskScore),
      recommendations: this.getRiskRecommendations(riskScore, diversification),
    };
  }

  async exportReport(userId: number, format: string, filters: ExportReportFilters) {
    // Aquí implementarías la lógica de exportación
    // Por ahora retornamos un placeholder
    return {
      message: `Reporte exportado en formato ${format}`,
      format,
      filters,
      downloadUrl: `/api/analytics/download-report/${userId}/${format}`,
      generatedAt: new Date(),
    };
  }

  // Métodos privados de ayuda
  private async calculateTotalBalance(wallets: Wallet[]): Promise<number> {
    let total = 0;
    
    for (const wallet of wallets) {
      const balance = await this.calculateWalletBalance(wallet);
      total += balance;
    }
    
    return total;
  }

  private async calculateWalletBalance(wallet: Wallet): Promise<number> {
    // Implementar cálculo de balance con precios actuales
    return wallet.balance || 0;
  }

  private async calculateMonthlyGrowth(userId: number): Promise<number> {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    // Implementar cálculo de crecimiento mensual
    return 0.05; // Placeholder
  }

  private async getTopWallets(userId: number): Promise<any[]> {
    const wallets = await this.walletRepository.find({
      where: { userId },
      order: { balance: 'DESC' },
      take: 5,
    });
    
    return wallets.map(wallet => ({
      id: wallet.id,
      name: wallet.name,
      balance: wallet.balance,
    }));
  }

  private async calculatePerformanceData(wallets: Wallet[], period: string): Promise<any[]> {
    // Implementar cálculo de datos de rendimiento
    return [];
  }

  private calculateTotalReturn(performanceData: any[]): number {
    // Implementar cálculo de retorno total
    return 0;
  }

  private calculateVolatility(performanceData: any[]): number {
    // Implementar cálculo de volatilidad
    return 0;
  }

  private analyzeTransactions(transactions: WalletTransaction[]): any {
    const totalAmount = transactions.reduce((acc, t) => acc + t.amount, 0);
    const byType = this.groupTransactionsByType(transactions);
    const byCategory = this.groupTransactionsByCategory(transactions);
    
    return {
      totalAmount,
      byType,
      byCategory,
      averageAmount: totalAmount / transactions.length,
    };
  }

  private groupTransactionsByType(transactions: WalletTransaction[]): any {
    return transactions.reduce((acc, t) => {
      acc[t.type] = (acc[t.type] || 0) + t.amount;
      return acc;
    }, {});
  }

  private groupTransactionsByCategory(transactions: WalletTransaction[]): any {
    return transactions.reduce((acc, t) => {
      const category = t.description || 'Sin categoría';
      acc[category] = (acc[category] || 0) + t.amount;
      return acc;
    }, {});
  }

  private groupTransactionsByMonth(transactions: WalletTransaction[]): any {
    return transactions.reduce((acc, t) => {
      const month = t.createdAt.toISOString().slice(0, 7);
      acc[month] = (acc[month] || 0) + t.amount;
      return acc;
    }, {});
  }

  private getTopCategories(categories: any, limit: number): any[] {
    return Object.entries(categories)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, limit)
      .map(([category, amount]) => ({ category, amount }));
  }

  private async calculateWalletPerformance(wallet: Wallet): Promise<number> {
    // Implementar cálculo de rendimiento de wallet
    return 0;
  }

  private calculateComparisonMetrics(comparison: any[]): any {
    // Implementar métricas de comparación
    return {};
  }

  private getStartDateFromPeriod(period: string): Date {
    const now = new Date();
    switch (period) {
      case '1m': return new Date(now.getFullYear(), now.getMonth() - 1, 1);
      case '3m': return new Date(now.getFullYear(), now.getMonth() - 3, 1);
      case '6m': return new Date(now.getFullYear(), now.getMonth() - 6, 1);
      case '1y': return new Date(now.getFullYear() - 1, now.getMonth(), 1);
      default: return new Date(now.getFullYear(), now.getMonth() - 3, 1);
    }
  }

  private getDaysFromPeriod(period: string): number {
    switch (period) {
      case '1d': return 1;
      case '7d': return 7;
      case '30d': return 30;
      default: return 7;
    }
  }

  private calculateAverageRevenue(transactions: WalletTransaction[]): number {
    if (transactions.length === 0) return 0;
    return transactions.reduce((acc, t) => acc + t.amount, 0) / transactions.length;
  }

  private calculateGrowthRate(revenueByMonth: any): number {
    // Implementar cálculo de tasa de crecimiento
    return 0;
  }

  private async calculatePortfolioVolatility(wallets: Wallet[]): Promise<number> {
    // Implementar cálculo de volatilidad del portafolio
    return 0;
  }

  private calculateDiversification(wallets: Wallet[]): number {
    // Implementar cálculo de diversificación
    return 0;
  }

  private calculateRiskScore(volatility: number, diversification: number): number {
    // Implementar cálculo de score de riesgo
    return 0;
  }

  private getRiskLevel(riskScore: number): string {
    if (riskScore < 0.3) return 'BAJO';
    if (riskScore < 0.7) return 'BAJO';
    return 'ALTO';
  }

  private getRiskRecommendations(riskScore: number, diversification: number): string[] {
    const recommendations: string[] = [];
    
    if (riskScore > 0.7) {
      recommendations.push('Considera diversificar tu portafolio');
      recommendations.push('Reduce la exposición a activos de alto riesgo');
    }
    
    if (diversification < 0.5) {
      recommendations.push('Aumenta la diversificación entre diferentes criptomonedas');
    }
    
    return recommendations;
  }
} 