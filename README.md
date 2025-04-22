
# 📦 DHL Express Clone - Logística Web App

Una aplicación web desarrollada para simular el funcionamiento de una empresa de logística tipo **DHL Express**, con funcionalidades como gestión de usuarios, paquetes, rutas de entrega optimizadas, seguimiento en tiempo real, notificaciones y más.

## 🚀 Características principales

- Gestión de usuarios (clientes, repartidores, administradores)
- Asignación de paquetes y planificación de entregas
- Cálculo de rutas óptimas considerando tráfico y clima
- Seguimiento de paquetes en tiempo real
- Notificaciones por WebSocket
- Historial de entregas y cambios de estado
- API REST documentada con Swagger

---

## 🛠️ Tecnologías utilizadas

### Backend:
- **NestJS** (v11)
- **TypeORM**
- **MySQL**
- **JWT** (para autenticación)
- **Passport**
- **WebSocket** (para notificaciones en tiempo real)
- **Swagger** (documentación de API)

---

## 📦 Instalación

1. Clona este repositorio:

```bash
git clone https://github.com/Cristian-HC/dhl-backend.git
cd dhl-backend
```

2. Instala las dependencias:

```bash
npm install
```

3. Configura las variables de entorno en un archivo `.env`:

```env
# 📦 Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_NAME=apptest

# 🔐 JWT 
JWT_SECRET= tralalero tralala
JWT_EXPIRES_IN=1d
```

4. Ejecuta las migraciones o asegúrate de que la base de datos tenga la estructura esperada (según entidades TypeORM).

5. Levanta el servidor:

```bash
npm run start:dev
```

---

## 🧪 Scripts disponibles

- `npm run start` - Inicia la aplicación
- `npm run start:dev` - Inicia en modo desarrollo (watch mode)
- `npm run build` - Compila el proyecto
- `npm run test` - Ejecuta pruebas unitarias
- `npm run test:e2e` - Ejecuta pruebas end-to-end
- `npm run lint` - Lint del código con ESLint
- `npm run format` - Formatea el código con Prettier

---

## 📚 Documentación de API

Una vez levantado el servidor, puedes acceder a la documentación Swagger en:

```
http://localhost:3000/api-docs#
```

---

## 🧩 Arquitectura

- `/src/modules/auth` → Módulo de autenticación
- `/src/modules/users` → Módulo de usuarios
- `/src/modules/packages` → Módulo de paquetes
- `/src/modules/routes` → Módulo de rutas
- `/src/modules/journeys` → Módulo de recorridos
- `/src/modules/notifications` → Notificaciones con WebSocket
- `/src/common` → Guardias, interceptores, enums, utilidades comunes

---

## 🛰️ Notificaciones en tiempo real

Las notificaciones se envían automáticamente al usuario (cliente o repartidor) mediante WebSocket cada vez que el estado de un paquete cambia.

---

## 📦 Entidades principales

- **User**: Modelo general con discriminador de tipo (`cliente`, `repartidor`, `admin`)
- **Package**: Información del paquete, estado, ubicación
- **Route**: Ruta entre sucursales
- **Journey**: Recorrido que une varios paquetes
- **Notification**: Notificaciones enviadas
- **HistoryPackage**: Historial de estados del paquete

---
