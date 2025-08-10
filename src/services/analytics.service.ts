import { apiService } from './api.service';
import { API_CONFIG } from '../config/api.config';

// Interfaces para los datos de analytics
export interface DashboardSummary {
  totalBalance: number;
  totalTransactions: number;
  monthlyGrowth: number;
  topWallets: Array<{
    id: number;
    name: string;
    balance: number;
  }>;
  walletsCount: number;
  lastUpdated: string;
}

export interface PortfolioPerformance {
  period: string;
  walletId?: number;
  performance: Array<{
    date: string;
    value: number;
    change: number;
  }>;
  totalReturn: number;
  volatility: number;
}

export interface TransactionAnalysis {
  filters: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  };
  totalTransactions: number;
  analysis: {
    byType: Record<string, number>;
    byCategory: Record<string, number>;
    byMonth: Record<string, number>;
    topCategories: Array<{
      category: string;
      amount: number;
    }>;
  };
  transactions: Array<{
    id: number;
    amount: number;
    type: string;
    category: string;
    description: string;
    createdAt: string;
    walletId: number;
  }>;
}

export interface ExpenseCategories {
  period: string;
  categories: Record<string, number>;
  totalExpenses: number;
  topCategories: Array<{
    category: string;
    amount: number;
  }>;
}

export interface WalletComparison {
  wallets: Array<{
    id: number;
    name: string;
    balance: number;
    performance: number;
    transactionsCount: number;
  }>;
  comparisonMetrics: {
    bestPerformer: number;
    worstPerformer: number;
    averageBalance: number;
    totalValue: number;
  };
}

export interface CryptoTrends {
  period: string;
  trends: Array<{
    symbol: string;
    currentPrice: number;
    priceChange: number;
    priceChangePercent: number;
    volume: number;
    marketCap: number;
  }>;
  lastUpdated: string;
}

export interface RevenueAnalysis {
  period: string;
  totalRevenue: number;
  revenueByMonth: Record<string, number>;
  revenueByCategory: Record<string, number>;
  averageRevenue: number;
  growthRate: number;
}

export interface RiskMetrics {
  portfolioValue: number;
  volatility: number;
  diversification: number;
  riskScore: number;
  riskLevel: string;
  recommendations: string[];
}

export interface ExportReport {
  message: string;
  format: string;
  filters: {
    startDate?: string;
    endDate?: string;
  };
  downloadUrl: string;
  generatedAt: string;
}

export class AnalyticsService {
  // Obtener resumen del dashboard
  static async getDashboardSummary(): Promise<DashboardSummary> {
    const response = await apiService.get<DashboardSummary>(
      API_CONFIG.ANALYTICS.DASHBOARD_SUMMARY
    );
    return response.data;
  }

  // Obtener rendimiento del portafolio
  static async getPortfolioPerformance(
    period: string = '30d',
    walletId?: number
  ): Promise<PortfolioPerformance> {
    const params = new URLSearchParams({ period });
    if (walletId) {
      params.append('walletId', walletId.toString());
    }

    const response = await apiService.get<PortfolioPerformance>(
      `${API_CONFIG.ANALYTICS.PORTFOLIO_PERFORMANCE}?${params}`
    );
    return response.data;
  }

  // Obtener análisis de transacciones
  static async getTransactionsAnalysis(filters: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  }): Promise<TransactionAnalysis> {
    const params = new URLSearchParams();
    
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.category) params.append('category', filters.category);
    if (filters.type) params.append('type', filters.type);

    const response = await apiService.get<TransactionAnalysis>(
      `${API_CONFIG.ANALYTICS.TRANSACTIONS_ANALYSIS}?${params}`
    );
    return response.data;
  }

  // Obtener análisis por categorías de gastos
  static async getExpenseCategories(period: string = '3m'): Promise<ExpenseCategories> {
    const response = await apiService.get<ExpenseCategories>(
      `${API_CONFIG.ANALYTICS.EXPENSE_CATEGORIES}?period=${period}`
    );
    return response.data;
  }

  // Obtener comparación entre wallets
  static async getWalletComparison(walletIds?: number[]): Promise<WalletComparison> {
    const params = new URLSearchParams();
    
    if (walletIds && walletIds.length > 0) {
      params.append('walletIds', walletIds.join(','));
    }

    const response = await apiService.get<WalletComparison>(
      `${API_CONFIG.ANALYTICS.WALLET_COMPARISON}?${params}`
    );
    return response.data;
  }

  // Obtener tendencias de criptomonedas
  static async getCryptoTrends(
    symbols?: string[],
    period: string = '7d'
  ): Promise<CryptoTrends> {
    const params = new URLSearchParams({ period });
    
    if (symbols && symbols.length > 0) {
      params.append('symbols', symbols.join(','));
    }

    const response = await apiService.get<CryptoTrends>(
      `${API_CONFIG.ANALYTICS.CRYPTO_TRENDS}?${params}`
    );
    return response.data;
  }

  // Obtener análisis de ingresos
  static async getRevenueAnalysis(period: string = '3m'): Promise<RevenueAnalysis> {
    const response = await apiService.get<RevenueAnalysis>(
      `${API_CONFIG.ANALYTICS.REVENUE_ANALYSIS}?period=${period}`
    );
    return response.data;
  }

  // Obtener métricas de riesgo
  static async getRiskMetrics(): Promise<RiskMetrics> {
    const response = await apiService.get<RiskMetrics>(
      API_CONFIG.ANALYTICS.RISK_METRICS
    );
    return response.data;
  }

  // Exportar reporte
  static async exportReport(
    format: string = 'pdf',
    filters: {
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<ExportReport> {
    const params = new URLSearchParams({ format });
    
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const response = await apiService.get<ExportReport>(
      `${API_CONFIG.ANALYTICS.EXPORT_REPORT}?${params}`
    );
    return response.data;
  }

  // Método para descargar reportes
  static async downloadReport(
    format: string = 'pdf',
    filters: {
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<void> {
    const params = new URLSearchParams({ format });
    
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const filename = `report-${format}-${new Date().toISOString().split('T')[0]}.${format}`;
    await apiService.download(
      `${API_CONFIG.ANALYTICS.EXPORT_REPORT}?${params}`,
      filename
    );
  }

  // Método para obtener datos en tiempo real (simulado)
  static async getRealTimeData(): Promise<{
    totalBalance: number;
    lastUpdate: string;
    priceChanges: Record<string, number>;
  }> {
    // En una implementación real, esto podría usar WebSockets
    const response = await apiService.get<{
      totalBalance: number;
      lastUpdate: string;
      priceChanges: Record<string, number>;
    }>('/analytics/real-time');
    
    return response.data;
  }

  // Método para obtener insights personalizados
  static async getPersonalizedInsights(): Promise<{
    recommendations: string[];
    alerts: string[];
    opportunities: string[];
  }> {
    const response = await apiService.get<{
      recommendations: string[];
      alerts: string[];
      opportunities: string[];
    }>('/analytics/insights');
    
    return response.data;
  }
} 