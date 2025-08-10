# 🔗 Configuración del Frontend para Conectar con el Backend

## 📋 Resumen

Tu backend de NestJS ya está completamente configurado y listo para recibir conexiones del frontend de Next.js. Aquí tienes toda la información necesaria para conectar ambos sistemas.

## 🚀 Estado del Backend

### ✅ **Módulos Implementados y Funcionando:**
- **Users Module** - Gestión completa de usuarios
- **Auth Module** - Autenticación JWT con estrategias local y JWT
- **Wallets Module** - Gestión de wallets y transacciones
- **Analytics Module** - Análisis completo y reportes
- **CryptoPrice Service** - Precios en tiempo real de criptomonedas

### ✅ **Entidades de Base de Datos:**
- **User** - Usuarios del sistema
- **Wallet** - Wallets de criptomonedas
- **WalletTransaction** - Transacciones de wallets

### ✅ **APIs Disponibles:**
- **Autenticación**: `/auth/*`
- **Usuarios**: `/users/*`
- **Wallets**: `/wallets/*`
- **Analytics**: `/analytics/*`

## 🔧 Configuración del Frontend

### 1. **Variables de Entorno**

Crea un archivo `.env.local` en tu proyecto Next.js:

```env
# URL del backend NestJS
NEXT_PUBLIC_API_URL=http://localhost:4000

# URLs de APIs de criptomonedas
NEXT_PUBLIC_COINGECKO_API_URL=https://api.coingecko.com/api/v3
NEXT_PUBLIC_BINANCE_API_URL=https://api.binance.com/api/v3

# Configuración de la aplicación
NEXT_PUBLIC_APP_NAME=MyMultiWallet
NEXT_PUBLIC_APP_URL=http://localhost:4001

# Configuración de WebSockets (futuro)
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

### 2. **Servicios de API Creados**

Ya tienes creados los siguientes servicios en tu backend:

- **`src/config/api.config.ts`** - Configuración central de APIs
- **`src/services/api.service.ts`** - Servicio base de API con manejo de tokens
- **`src/services/auth.service.ts`** - Servicio de autenticación completo
- **`src/services/wallets.service.ts`** - Servicio de gestión de wallets
- **`src/services/analytics.service.ts`** - Servicio de analytics y reportes

### 3. **Uso en Componentes Next.js**

#### **Ejemplo de Login:**
```typescript
import { AuthService } from '@/services/auth.service';

const handleLogin = async (email: string, password: string) => {
  try {
    const response = await AuthService.login({ email, password });
    // Usuario autenticado exitosamente
    router.push('/dashboard');
  } catch (error) {
    console.error('Error de login:', error);
  }
};
```

#### **Ejemplo de Dashboard:**
```typescript
import { AnalyticsService } from '@/services/analytics.service';
import { WalletsService } from '@/services/wallets.service';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [wallets, setWallets] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashboardSummary, walletsList] = await Promise.all([
          AnalyticsService.getDashboardSummary(),
          WalletsService.getWallets()
        ]);
        
        setSummary(dashboardSummary);
        setWallets(walletsList);
      } catch (error) {
        console.error('Error cargando datos:', error);
      }
    };

    loadData();
  }, []);

  // Renderizar dashboard...
};
```

#### **Ejemplo de Gestión de Wallets:**
```typescript
import { WalletsService } from '@/services/wallets.service';

const WalletsPage = () => {
  const [wallets, setWallets] = useState([]);

  const createWallet = async (walletData) => {
    try {
      const newWallet = await WalletsService.createWallet(walletData);
      setWallets(prev => [...prev, newWallet]);
    } catch (error) {
      console.error('Error creando wallet:', error);
    }
  };

  const deleteWallet = async (id) => {
    try {
      await WalletsService.deleteWallet(id);
      setWallets(prev => prev.filter(w => w.id !== id));
    } catch (error) {
      console.error('Error eliminando wallet:', error);
    }
  };

  // Renderizar lista de wallets...
};
```

## 🌐 Endpoints Disponibles

### **Autenticación:**
- `POST /auth/login` - Iniciar sesión
- `POST /auth/register` - Registrar usuario
- `POST /auth/refresh` - Refrescar token
- `POST /auth/logout` - Cerrar sesión
- `GET /auth/verify` - Verificar token

### **Usuarios:**
- `GET /users/profile` - Obtener perfil
- `PUT /users/profile` - Actualizar perfil
- `DELETE /users/profile` - Eliminar cuenta

### **Wallets:**
- `GET /wallets` - Listar wallets
- `POST /wallets` - Crear wallet
- `GET /wallets/:id` - Obtener wallet
- `PUT /wallets/:id` - Actualizar wallet
- `DELETE /wallets/:id` - Eliminar wallet
- `GET /wallets/:id/transactions` - Transacciones de wallet
- `GET /wallets/:id/balance` - Balance de wallet

### **Analytics:**
- `GET /analytics/dashboard-summary` - Resumen del dashboard
- `GET /analytics/portfolio-performance` - Rendimiento del portafolio
- `GET /analytics/transactions-analysis` - Análisis de transacciones
- `GET /analytics/expense-categories` - Categorías de gastos
- `GET /analytics/wallet-comparison` - Comparación de wallets
- `GET /analytics/crypto-trends` - Tendencias de criptomonedas
- `GET /analytics/revenue-analysis` - Análisis de ingresos
- `GET /analytics/risk-metrics` - Métricas de riesgo
- `GET /analytics/export-report` - Exportar reportes

## 🔐 Autenticación y Seguridad

### **Flujo de Autenticación:**
1. Usuario hace login con email/password
2. Backend valida credenciales y retorna JWT
3. Frontend almacena token en localStorage
4. Todas las peticiones incluyen token en header Authorization
5. Backend valida token en cada petición protegida

### **Manejo de Tokens:**
- **Access Token**: JWT válido por 24 horas
- **Refresh Token**: Para renovar access token
- **Auto-refresh**: El servicio detecta tokens próximos a expirar
- **Logout automático**: Si el refresh falla

### **Protección de Rutas:**
```typescript
// En tu Next.js, protege rutas así:
import { AuthService } from '@/services/auth.service';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const isValid = await AuthService.verifyToken();
      setIsAuthenticated(isValid);
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  if (isLoading) return <div>Cargando...</div>;
  if (!isAuthenticated) return <div>No autorizado</div>;

  return children;
};
```

## 📊 Manejo de Errores

### **Tipos de Errores:**
- **401 Unauthorized**: Token inválido o expirado
- **403 Forbidden**: Usuario no tiene permisos
- **404 Not Found**: Recurso no encontrado
- **422 Validation Error**: Datos inválidos
- **500 Internal Server Error**: Error del servidor

### **Manejo en Frontend:**
```typescript
try {
  const data = await AnalyticsService.getDashboardSummary();
  // Procesar datos exitosamente
} catch (error) {
  if (error.message.includes('401')) {
    // Token expirado, redirigir a login
    AuthService.logout();
    router.push('/login');
  } else if (error.message.includes('422')) {
    // Error de validación, mostrar mensaje al usuario
    setError('Datos inválidos');
  } else {
    // Error general
    setError('Error del servidor');
  }
}
```

## 🚀 Próximos Pasos

### **1. Iniciar el Backend:**
```bash
cd /ruta/a/tu/backend
npm install
npm run start:dev
```

### **2. Verificar que el Backend esté funcionando:**
- Backend en: http://localhost:4000
- Swagger docs en: http://localhost:4000/api

### **3. En tu Frontend Next.js:**
```bash
cd /ruta/a/tu/frontend
npm install
npm run dev
```

### **4. Probar la conexión:**
- Frontend en: http://localhost:4001
- Verificar que las APIs respondan correctamente

## 🔍 Debugging

### **Verificar Conexión:**
```typescript
// En la consola del navegador:
import { apiService } from '@/services/api.service';
import { AuthService } from '@/services/auth.service';

// Verificar si el backend responde
fetch('http://localhost:4000/health').then(r => console.log(r.status));

// Verificar autenticación
console.log('Usuario autenticado:', AuthService.isAuthenticated());
console.log('Token actual:', AuthService.getCurrentToken());
```

### **Logs del Backend:**
- Revisar consola donde ejecutas `npm run start:dev`
- Verificar que no haya errores de base de datos
- Confirmar que las entidades se sincronicen correctamente

## 📝 Notas Importantes

1. **CORS**: El backend ya está configurado para aceptar conexiones desde `http://localhost:4001`
2. **Base de Datos**: Asegúrate de que PostgreSQL esté corriendo y las credenciales sean correctas
3. **Variables de Entorno**: Copia `.env.example` a `.env` y configura tu base de datos
4. **Puertos**: Backend en 4000, Frontend en 4001 (configurado en CORS)

## 🎯 Funcionalidades Listas para Usar

- ✅ Sistema completo de autenticación
- ✅ Gestión de usuarios y perfiles
- ✅ CRUD completo de wallets
- ✅ Sistema de transacciones
- ✅ Analytics avanzados con gráficos
- ✅ Reportes exportables
- ✅ Precios de criptomonedas en tiempo real
- ✅ Métricas de riesgo y rendimiento

¡Tu backend está completamente listo para recibir conexiones del frontend! 🚀 