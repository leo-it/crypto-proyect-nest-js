import { API_CONFIG, buildApiUrl, buildAuthHeaders } from '../config/api.config';

export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error: string;
  timestamp: string;
}

export class ApiService {
  private static instance: ApiService;
  private authToken: string | null = null;

  private constructor() {}

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  // Método para establecer el token de autenticación
  public setAuthToken(token: string): void {
    this.authToken = token;
  }

  // Método para limpiar el token de autenticación
  public clearAuthToken(): void {
    this.authToken = null;
  }

  // Método base para hacer peticiones HTTP
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = buildApiUrl(endpoint);
    const headers = buildAuthHeaders(this.authToken || undefined);

    const config: RequestInit = {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({
          message: 'Error de red',
          statusCode: response.status,
          error: 'Network Error',
          timestamp: new Date().toISOString(),
        }));

        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Métodos HTTP básicos
  public async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  public async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  public async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Método para subir archivos
  public async upload<T>(endpoint: string, file: File): Promise<ApiResponse<T>> {
    const formData = new FormData();
    formData.append('file', file);

    const url = buildApiUrl(endpoint);
    const headers = buildAuthHeaders(this.authToken || undefined);
    delete headers['Content-Type']; // FormData establece su propio Content-Type

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`Upload Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Método para descargar archivos
  public async download(endpoint: string, filename?: string): Promise<void> {
    const url = buildApiUrl(endpoint);
    const headers = buildAuthHeaders(this.authToken || undefined);

    try {
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error(`Download Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Método para hacer peticiones con retry automático
  public async requestWithRetry<T>(
    endpoint: string,
    options: RequestInit = {},
    maxAttempts: number = API_CONFIG.RETRY.MAX_ATTEMPTS
  ): Promise<ApiResponse<T>> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await this.request<T>(endpoint, options);
      } catch (error) {
        lastError = error as Error;
        
        if (attempt === maxAttempts) {
          break;
        }

        // Esperar antes del siguiente intento
        await new Promise(resolve => 
          setTimeout(resolve, API_CONFIG.RETRY.DELAY * attempt)
        );
      }
    }

    throw lastError!;
  }

  // Método para verificar si el token es válido
  public async validateToken(): Promise<boolean> {
    if (!this.authToken) {
      return false;
    }

    try {
      await this.get('/auth/verify');
      return true;
    } catch (error) {
      this.clearAuthToken();
      return false;
    }
  }

  // Método para refrescar el token
  public async refreshToken(): Promise<string | null> {
    try {
      const response = await this.post<{ access_token: string }>('/auth/refresh');
      const newToken = response.data.access_token;
      this.setAuthToken(newToken);
      return newToken;
    } catch (error) {
      this.clearAuthToken();
      return null;
    }
  }
}

// Exportar una instancia singleton
export const apiService = ApiService.getInstance(); 