export const API_CONFIG = {
  // URLs base de la API
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
  API_VERSION: 'v1',
  
  // Endpoints de autenticación
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    VERIFY: '/auth/verify',
  },
  
  // Endpoints de usuarios
  USERS: {
    PROFILE: '/users/profile',
    UPDATE: '/users/profile',
    DELETE: '/users/profile',
  },
  
  // Endpoints de wallets
  WALLETS: {
    LIST: '/wallets',
    CREATE: '/wallets',
    GET: (id: string) => `/wallets/${id}`,
    UPDATE: (id: string) => `/wallets/${id}`,
    DELETE: (id: string) => `/wallets/${id}`,
    TRANSACTIONS: (id: string) => `/wallets/${id}/transactions`,
    BALANCE: (id: string) => `/wallets/${id}/balance`,
  },
  
  // Endpoints de analytics
  ANALYTICS: {
    DASHBOARD_SUMMARY: '/analytics/dashboard-summary',
    PORTFOLIO_PERFORMANCE: '/analytics/portfolio-performance',
    TRANSACTIONS_ANALYSIS: '/analytics/transactions-analysis',
    EXPENSE_CATEGORIES: '/analytics/expense-categories',
    WALLET_COMPARISON: '/analytics/wallet-comparison',
    CRYPTO_TRENDS: '/analytics/crypto-trends',
    REVENUE_ANALYSIS: '/analytics/revenue-analysis',
    RISK_METRICS: '/analytics/risk-metrics',
    EXPORT_REPORT: '/analytics/export-report',
  },
  
  // Endpoints de transacciones
  TRANSACTIONS: {
    LIST: '/wallets/transactions',
    CREATE: '/wallets/transactions',
    GET: (id: string) => `/wallets/transactions/${id}`,
    UPDATE: (id: string) => `/wallets/transactions/${id}`,
    DELETE: (id: string) => `/wallets/transactions/${id}`,
  },
  
  // Configuración de headers
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Timeouts
  TIMEOUTS: {
    REQUEST: 30000, // 30 segundos
    AUTH: 10000,    // 10 segundos para auth
  },
  
  // Configuración de retry
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000, // 1 segundo
  },
};

// Función helper para construir URLs completas
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Función helper para construir headers con token de autenticación
export const buildAuthHeaders = (token?: string): Record<string, string> => {
  const headers = { ...API_CONFIG.HEADERS };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

// Configuración de websockets (para futuras implementaciones)
export const WEBSOCKET_CONFIG = {
  URL: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000',
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY: 1000,
};

// Configuración de notificaciones push (para futuras implementaciones)
export const PUSH_CONFIG = {
  VAPID_PUBLIC_KEY: process.env.NEXT_PUBLIC_VAPID_KEY || '',
  ENDPOINT: '/api/push/subscribe',
}; 