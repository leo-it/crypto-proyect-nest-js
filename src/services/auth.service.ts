import { apiService } from './api.service';
import { API_CONFIG } from '../config/api.config';

// Interfaces para la autenticación
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  country?: string;
  acceptTerms: boolean;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    dateOfBirth?: string;
    country?: string;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    twoFactorEnabled: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
  country?: string;
  avatar?: File;
}

export interface Enable2FARequest {
  phone: string;
}

export interface Verify2FARequest {
  code: string;
}

export interface UserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  country?: string;
  avatar?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  twoFactorEnabled: boolean;
  preferences: {
    language: string;
    timezone: string;
    currency: string;
    theme: 'light' | 'dark' | 'auto';
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
      security: boolean;
      marketing: boolean;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export class AuthService {
  // Iniciar sesión
  static async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      API_CONFIG.AUTH.LOGIN,
      credentials
    );
    
    // Establecer el token en el servicio de API
    apiService.setAuthToken(response.data.access_token);
    
    // Guardar tokens en localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  }

  // Registrar nuevo usuario
  static async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(
      API_CONFIG.AUTH.REGISTER,
      userData
    );
    
    // Establecer el token en el servicio de API
    apiService.setAuthToken(response.data.access_token);
    
    // Guardar tokens en localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('refresh_token', response.data.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  }

  // Cerrar sesión
  static async logout(): Promise<void> {
    try {
      await apiService.post(API_CONFIG.AUTH.LOGOUT);
    } catch (error) {
      console.warn('Error during logout:', error);
    } finally {
      // Limpiar tokens del servicio de API
      apiService.clearAuthToken();
      
      // Limpiar localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
      }
    }
  }

  // Refrescar token
  static async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await apiService.post<{ access_token: string }>(
        API_CONFIG.AUTH.REFRESH,
        { refresh_token: refreshToken }
      );
      
      const newToken = response.data.access_token;
      
      // Actualizar token en el servicio de API
      apiService.setAuthToken(newToken);
      
      // Actualizar localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', newToken);
      }
      
      return newToken;
    } catch (error) {
      console.error('Error refreshing token:', error);
      // Si falla el refresh, hacer logout
      await this.logout();
      return null;
    }
  }

  // Verificar token
  static async verifyToken(): Promise<boolean> {
    try {
      await apiService.get(API_CONFIG.AUTH.VERIFY);
      return true;
    } catch (error) {
      return false;
    }
  }

  // Obtener perfil del usuario
  static async getProfile(): Promise<UserProfile> {
    const response = await apiService.get<UserProfile>(API_CONFIG.USERS.PROFILE);
    return response.data;
  }

  // Actualizar perfil del usuario
  static async updateProfile(profileData: UpdateProfileRequest): Promise<UserProfile> {
    const formData = new FormData();
    
    Object.entries(profileData).forEach(([key, value]) => {
      if (value !== undefined) {
        if (value instanceof File) {
          formData.append(key, value);
        } else {
          formData.append(key, String(value));
        }
      }
    });

    const response = await apiService.patch<UserProfile>(
      API_CONFIG.USERS.UPDATE,
      formData
    );
    
    // Actualizar usuario en localStorage
    if (typeof window !== 'undefined') {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...currentUser, ...response.data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    
    return response.data;
  }

  // Cambiar contraseña
  static async changePassword(passwordData: ChangePasswordRequest): Promise<void> {
    await apiService.put('/users/change-password', passwordData);
  }

  // Solicitar restablecimiento de contraseña
  static async forgotPassword(email: string): Promise<void> {
    await apiService.post('/auth/forgot-password', { email });
  }

  // Restablecer contraseña
  static async resetPassword(resetData: ResetPasswordRequest): Promise<void> {
    await apiService.post('/auth/reset-password', resetData);
  }

  // Habilitar 2FA
  static async enable2FA(phone: string): Promise<{ qrCode?: string; message: string }> {
    const response = await apiService.post<{ qrCode?: string; message: string }>(
      '/auth/enable-2fa',
      { phone }
    );
    return response.data;
  }

  // Verificar código 2FA
  static async verify2FA(code: string): Promise<{ success: boolean; message: string }> {
    const response = await apiService.post<{ success: boolean; message: string }>(
      '/auth/verify-2fa',
      { code }
    );
    return response.data;
  }

  // Deshabilitar 2FA
  static async disable2FA(): Promise<void> {
    await apiService.post('/auth/disable-2fa');
  }

  // Verificar email
  static async verifyEmail(token: string): Promise<void> {
    await apiService.post('/auth/verify-email', { token });
  }

  // Reenviar verificación de email
  static async resendEmailVerification(): Promise<void> {
    await apiService.post('/auth/resend-email-verification');
  }

  // Verificar teléfono
  static async verifyPhone(code: string): Promise<void> {
    await apiService.post('/auth/verify-phone', { code });
  }

  // Reenviar verificación de teléfono
  static async resendPhoneVerification(): Promise<void> {
    await apiService.post('/auth/resend-phone-verification');
  }

  // Obtener sesiones activas
  static async getActiveSessions(): Promise<Array<{
    id: string;
    device: string;
    browser: string;
    ip: string;
    lastActivity: string;
    isCurrent: boolean;
  }>> {
    const response = await apiService.get<Array<{
      id: string;
      device: string;
      browser: string;
      ip: string;
      lastActivity: string;
      isCurrent: boolean;
    }>>('/auth/sessions');
    
    return response.data;
  }

  // Revocar sesión
  static async revokeSession(sessionId: string): Promise<void> {
    await apiService.delete(`/auth/sessions/${sessionId}`);
  }

  // Revocar todas las sesiones excepto la actual
  static async revokeAllOtherSessions(): Promise<void> {
    await apiService.delete('/auth/sessions/others');
  }

  // Verificar si el usuario está autenticado
  static isAuthenticated(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    
    const token = localStorage.getItem('access_token');
    return !!token;
  }

  // Obtener token actual
  static getCurrentToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    
    return localStorage.getItem('access_token');
  }

  // Obtener usuario actual
  static getCurrentUser(): any | null {
    if (typeof window === 'undefined') {
      return null;
    }
    
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Inicializar autenticación desde localStorage
  static initializeAuth(): void {
    if (typeof window === 'undefined') {
      return;
    }
    
    const token = localStorage.getItem('access_token');
    if (token) {
      apiService.setAuthToken(token);
    }
  }

  // Verificar si el token está próximo a expirar
  static isTokenExpiringSoon(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    
    const token = localStorage.getItem('access_token');
    if (!token) {
      return true;
    }
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expirationTime = payload.exp * 1000; // Convertir a milisegundos
      const currentTime = Date.now();
      const timeUntilExpiry = expirationTime - currentTime;
      
      // Considerar que expira pronto si queda menos de 5 minutos
      return timeUntilExpiry < 5 * 60 * 1000;
    } catch (error) {
      return true;
    }
  }
}

// Inicializar autenticación cuando se importa el módulo
if (typeof window !== 'undefined') {
  AuthService.initializeAuth();
} 