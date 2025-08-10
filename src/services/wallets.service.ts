import { apiService } from './api.service';
import { API_CONFIG } from '../config/api.config';

// Interfaces para los datos de wallets
export interface Wallet {
  id: number;
  name: string;
  description?: string;
  type: 'hot' | 'cold' | 'exchange' | 'defi';
  status: 'active' | 'inactive' | 'suspended';
  currency: string;
  balance: number;
  address?: string;
  isDefault: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWalletRequest {
  name: string;
  description?: string;
  type: 'hot' | 'cold' | 'exchange' | 'defi';
  currency: string;
  address?: string;
  isDefault?: boolean;
  metadata?: Record<string, any>;
}

export interface UpdateWalletRequest {
  name?: string;
  description?: string;
  type?: 'hot' | 'cold' | 'exchange' | 'defi';
  status?: 'active' | 'inactive' | 'suspended';
  isDefault?: boolean;
  metadata?: Record<string, any>;
}

export interface WalletTransaction {
  id: number;
  walletId: number;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  amount: number;
  description: string;
  reference?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionRequest {
  walletId: number;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  amount: number;
  description: string;
  reference?: string;
  metadata?: Record<string, any>;
}

export interface UpdateTransactionRequest {
  type?: 'income' | 'expense' | 'transfer';
  category?: string;
  amount?: number;
  description?: string;
  reference?: string;
  metadata?: Record<string, any>;
}

export interface WalletBalance {
  walletId: number;
  currency: string;
  balance: number;
  usdValue: number;
  lastUpdated: string;
}

export interface WalletStats {
  totalTransactions: number;
  totalIncome: number;
  totalExpenses: number;
  averageTransaction: number;
  lastTransactionDate?: string;
}

export class WalletsService {
  // Obtener todas las wallets del usuario
  static async getWallets(): Promise<Wallet[]> {
    const response = await apiService.get<Wallet[]>(API_CONFIG.WALLETS.LIST);
    return response.data;
  }

  // Obtener una wallet específica
  static async getWallet(id: number): Promise<Wallet> {
    const response = await apiService.get<Wallet>(API_CONFIG.WALLETS.GET(id.toString()));
    return response.data;
  }

  // Crear una nueva wallet
  static async createWallet(walletData: CreateWalletRequest): Promise<Wallet> {
    const response = await apiService.post<Wallet>(
      API_CONFIG.WALLETS.CREATE,
      walletData
    );
    return response.data;
  }

  // Actualizar una wallet existente
  static async updateWallet(id: number, walletData: UpdateWalletRequest): Promise<Wallet> {
    const response = await apiService.put<Wallet>(
      API_CONFIG.WALLETS.UPDATE(id.toString()),
      walletData
    );
    return response.data;
  }

  // Eliminar una wallet
  static async deleteWallet(id: number): Promise<void> {
    await apiService.delete(API_CONFIG.WALLETS.DELETE(id.toString()));
  }

  // Obtener transacciones de una wallet
  static async getWalletTransactions(walletId: number): Promise<WalletTransaction[]> {
    const response = await apiService.get<WalletTransaction[]>(
      API_CONFIG.WALLETS.TRANSACTIONS(walletId.toString())
    );
    return response.data;
  }

  // Crear una nueva transacción
  static async createTransaction(transactionData: CreateTransactionRequest): Promise<WalletTransaction> {
    const response = await apiService.post<WalletTransaction>(
      API_CONFIG.TRANSACTIONS.CREATE,
      transactionData
    );
    return response.data;
  }

  // Obtener una transacción específica
  static async getTransaction(id: number): Promise<WalletTransaction> {
    const response = await apiService.get<WalletTransaction>(
      API_CONFIG.TRANSACTIONS.GET(id.toString())
    );
    return response.data;
  }

  // Actualizar una transacción existente
  static async updateTransaction(id: number, transactionData: UpdateTransactionRequest): Promise<WalletTransaction> {
    const response = await apiService.put<WalletTransaction>(
      API_CONFIG.TRANSACTIONS.UPDATE(id.toString()),
      transactionData
    );
    return response.data;
  }

  // Eliminar una transacción
  static async deleteTransaction(id: number): Promise<void> {
    await apiService.delete(API_CONFIG.TRANSACTIONS.DELETE(id.toString()));
  }

  // Obtener balance de una wallet
  static async getWalletBalance(walletId: number): Promise<WalletBalance> {
    const response = await apiService.get<WalletBalance>(
      API_CONFIG.WALLETS.BALANCE(walletId.toString())
    );
    return response.data;
  }

  // Obtener estadísticas de una wallet
  static async getWalletStats(walletId: number): Promise<WalletStats> {
    const response = await apiService.get<WalletStats>(
      `/wallets/${walletId}/stats`
    );
    return response.data;
  }

  // Obtener todas las transacciones del usuario
  static async getAllTransactions(filters?: {
    startDate?: string;
    endDate?: string;
    type?: string;
    category?: string;
    walletId?: number;
  }): Promise<WalletTransaction[]> {
    const params = new URLSearchParams();
    
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.walletId) params.append('walletId', filters.walletId.toString());

    const response = await apiService.get<WalletTransaction[]>(
      `${API_CONFIG.TRANSACTIONS.LIST}?${params}`
    );
    return response.data;
  }

  // Obtener resumen de todas las wallets
  static async getWalletsSummary(): Promise<{
    totalWallets: number;
    totalBalance: number;
    totalUsdValue: number;
    walletsByCurrency: Record<string, number>;
    activeWallets: number;
  }> {
    const response = await apiService.get<{
      totalWallets: number;
      totalBalance: number;
      totalUsdValue: number;
      walletsByCurrency: Record<string, number>;
      activeWallets: number;
    }>('/wallets/summary');
    
    return response.data;
  }

  // Obtener historial de precios de una criptomoneda
  static async getCryptoPriceHistory(
    symbol: string,
    days: number = 30
  ): Promise<Array<{
    date: string;
    price: number;
    volume: number;
  }>> {
    const response = await apiService.get<Array<{
      date: string;
      price: number;
      volume: number;
    }>>(`/crypto/price-history?symbol=${symbol}&days=${days}`);
    
    return response.data;
  }

  // Obtener precios actuales de múltiples criptomonedas
  static async getCryptoPrices(symbols: string[]): Promise<Record<string, {
    price: number;
    change24h: number;
    changePercent24h: number;
    volume: number;
    marketCap: number;
  }>> {
    const response = await apiService.get<Record<string, {
      price: number;
      change24h: number;
      changePercent24h: number;
      volume: number;
      marketCap: number;
    }>>(`/crypto/prices?symbols=${symbols.join(',')}`);
    
    return response.data;
  }

  // Obtener top criptomonedas por capitalización de mercado
  static async getTopCryptos(limit: number = 20): Promise<Array<{
    symbol: string;
    name: string;
    price: number;
    changePercent24h: number;
    marketCap: number;
    volume: number;
  }>> {
    const response = await apiService.get<Array<{
      symbol: string;
      name: string;
      price: number;
      changePercent24h: number;
      marketCap: number;
      volume: number;
    }>>(`/crypto/top?limit=${limit}`);
    
    return response.data;
  }

  // Obtener notificaciones de wallet
  static async getWalletNotifications(walletId?: number): Promise<Array<{
    id: number;
    type: 'balance_alert' | 'transaction' | 'security' | 'system';
    title: string;
    message: string;
    isRead: boolean;
    createdAt: string;
  }>> {
    const params = walletId ? `?walletId=${walletId}` : '';
    const response = await apiService.get<Array<{
      id: number;
      type: 'balance_alert' | 'transaction' | 'security' | 'system';
      title: string;
      message: string;
      isRead: boolean;
      createdAt: string;
    }>>(`/wallets/notifications${params}`);
    
    return response.data;
  }

  // Marcar notificación como leída
  static async markNotificationAsRead(notificationId: number): Promise<void> {
    await apiService.patch(`/wallets/notifications/${notificationId}/read`);
  }

  // Obtener configuraciones de alertas de una wallet
  static async getWalletAlerts(walletId: number): Promise<Array<{
    id: number;
    type: 'balance_threshold' | 'price_change' | 'transaction_amount';
    condition: string;
    value: number;
    isActive: boolean;
  }>> {
    const response = await apiService.get<Array<{
      id: number;
      type: 'balance_threshold' | 'price_change' | 'transaction_amount';
      condition: string;
      value: number;
      isActive: boolean;
    }>>(`/wallets/${walletId}/alerts`);
    
    return response.data;
  }

  // Crear una nueva alerta para una wallet
  static async createWalletAlert(walletId: number, alertData: {
    type: 'balance_threshold' | 'price_change' | 'transaction_amount';
    condition: string;
    value: number;
  }): Promise<{
    id: number;
    type: string;
    condition: string;
    value: number;
    isActive: boolean;
  }> {
    const response = await apiService.post<{
      id: number;
      type: string;
      condition: string;
      value: number;
      isActive: boolean;
    }>(`/wallets/${walletId}/alerts`, alertData);
    
    return response.data;
  }
} 