# Proyecto Backend con NestJS

Este es un proyecto backend desarrollado con [NestJS](https://nestjs.com/), un framework progresivo de Node.js para construir aplicaciones del lado del servidor escalables y eficientes.

## 🚀 Características

- **Framework**: NestJS v11
- **Lenguaje**: TypeScript
- **Base de datos**: Por configurar
- **Testing**: Jest
- **Linting**: ESLint + Prettier

## 📋 Prerrequisitos

- Node.js (v18 o superior)
- npm o yarn

## 🛠️ Instalación

1. **Clonar el repositorio** (si aplica):
```bash
git clone <url-del-repositorio>
cd back
```

2. **Instalar dependencias**:
```bash
npm install
```

## 🏃‍♂️ Ejecutar el proyecto

### Desarrollo
```bash
npm run start:dev
```
El servidor se ejecutará en `http://localhost:4000`

### Producción
```bash
npm run build
npm run start:prod
```

### Debug
```bash
npm run start:debug
```

## 🧪 Testing

```bash
# Ejecutar tests unitarios
npm run test

# Ejecutar tests en modo watch
npm run test:watch

# Ejecutar tests con coverage
npm run test:cov

# Ejecutar tests e2e
npm run test:e2e
```

## 📁 Estructura del proyecto

```
src/
├── app.controller.ts    # Controlador principal
├── app.service.ts       # Servicio principal
├── app.module.ts        # Módulo principal
└── main.ts             # Punto de entrada de la aplicación
```

## 🔧 Scripts disponibles

- `npm run build` - Compilar el proyecto
- `npm run format` - Formatear código con Prettier
- `npm run lint` - Ejecutar ESLint
- `npm run start` - Iniciar en modo producción
- `npm run start:dev` - Iniciar en modo desarrollo con hot reload

## 📝 Próximos pasos

1. Configurar base de datos (PostgreSQL, MongoDB, etc.)
2. Implementar autenticación y autorización
3. Crear módulos para diferentes entidades
4. Configurar variables de entorno
5. Implementar validación de datos
6. Configurar logging

## 🤝 Contribuir

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 🆘 Soporte

Si tienes alguna pregunta o problema, por favor abre un issue en el repositorio.
