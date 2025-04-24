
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

# 🌿 Convenciones de Ramas Git

Esta guía establece una convención clara para nombrar ramas en el repositorio, facilitando la colaboración y el entendimiento del flujo de trabajo.

## 📌 Estructura básica

```
<tipo>/<descripción-corta>
```

## 🧩 Tipos comunes

| Prefijo      | Propósito                                      |
|--------------|------------------------------------------------|
| `feature/`   | Nueva funcionalidad                            |
| `bugfix/`    | Corrección de errores                          |
| `hotfix/`    | Corrección crítica para producción             |
| `refactor/`  | Reestructuración o mejora del código existente |
| `test/`      | Ramas relacionadas con pruebas                  |
| `docs/`      | Documentación                                   |
| `chore/`     | Tareas menores o de mantenimiento               |

## ✏️ Reglas de formato

- Usar letras **minúsculas**.
- Separar palabras con **guiones medios** (`-`).
- Ser **descriptivo pero conciso**.
- Opcional: Incluir el **ID de la tarea** (por ejemplo: `feature/PKG-42-crud-package`).

## ✅ Ejemplos

### Funcionalidades
- `feature/crud-package`
- `feature/add-tracking-system`
- `feature/assign-courier-to-journey`

### Corrección de errores
- `bugfix/fix-package-status-update`
- `bugfix/courier-login-issue`

### Refactorizaciones
- `refactor/optimize-route-service`
- `refactor/rename-user-entity`

### Documentación
- `docs/update-api-docs`
- `docs/add-branching-conventions`

---

## 📚 Documentación de API

Una vez levantado el servidor, puedes acceder a la documentación Swagger en:

```
http://localhost:3000/api-docs#
```

---


# Convenciones de Commits

Este documento establece las convenciones de commit que deben seguirse para mantener un historial de commits limpio, coherente y fácil de entender.

## Tipos de Commit

Cada commit debe comenzar con un tipo que describe el propósito del cambio. Los tipos más comunes son:

- **feat**: Añadir una nueva característica o funcionalidad.
  - Ejemplo: `feat: agregar funcionalidad de búsqueda en productos`
  
- **fix**: Corregir un bug o error.
  - Ejemplo: `fix: corregir error de validación en el formulario de login`
  
- **docs**: Cambios en la documentación (como README, comentarios en el código, etc.).
  - Ejemplo: `docs: actualizar la documentación del API`
  
- **style**: Cambios en el estilo del código que no afectan su funcionamiento (como formato, espacios, etc.).
  - Ejemplo: `style: cambiar formato de los comentarios`

- **refactor**: Refactorización del código, es decir, cambios en la estructura del código que no alteran su comportamiento.
  - Ejemplo: `refactor: optimizar la función de cálculo de rutas`

- **perf**: Mejora del rendimiento del código.
  - Ejemplo: `perf: optimizar la carga de productos en la página`

- **test**: Añadir o modificar pruebas.
  - Ejemplo: `test: agregar pruebas unitarias para la función de login`

- **chore**: Tareas generales, como la configuración del proyecto, actualización de dependencias, entre otras.
  - Ejemplo: `chore: actualizar dependencias de desarrollo`

## Formato del Commit

El formato del mensaje de commit debe ser el siguiente:

```
<tipo>(<área opcional>): <mensaje corto en minúsculas y en presente>
```

### Ejemplos:

- `feat: agregar filtro de búsqueda en productos`
- `fix: corregir error en la validación de datos`
- `docs: actualizar la descripción del proyecto en README`

### Notas:

- Los tipos de commit deben escribirse en minúsculas.
- Los mensajes deben ser claros y concisos, describiendo el cambio realizado.
- Utilizar el tiempo presente (e.g., "agregar" en lugar de "agregado").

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
