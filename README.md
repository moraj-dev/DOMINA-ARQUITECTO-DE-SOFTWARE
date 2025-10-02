# DominaQuiz - Sistema de Gestión de Usuarios y Tareas

## 📋 Resumen del Proyecto

**DominaQuiz** es una aplicación completa de gestión de usuarios y tareas desarrollada con **arquitectura de microservicios**. El sistema implementa principios de separación de responsabilidades, escalabilidad y mantenibilidad, proporcionando una solución robusta para la gestión de tareas empresariales.

## 🏗️ Arquitectura del Sistema

### Arquitectura de Microservicios
El proyecto está construido siguiendo los principios de **microservicios** con los siguientes componentes:

```
DominaQuiz/
├── frontend/                  # Aplicación React (Puerto 3000)
├── microservices/
│   ├── auth-service/          # Microservicio de autenticación (Puerto 3001)
│   └── tasks-service/         # Microservicio de gestión de tareas (Puerto 3002)
├── docker-compose.yml         # Orquestación de servicios
└── package.json              # Scripts de gestión
```

### Comunicación Entre Servicios
- **Frontend ↔ Auth Service**: Autenticación y gestión de usuarios
- **Frontend ↔ Tasks Service**: Operaciones CRUD de tareas
- **Tasks Service ↔ Auth Service**: Validación de tokens JWT

## 🎯 Frontend - Aplicación React

### Tecnologías Implementadas
- **React 18** con **TypeScript** para desarrollo tipado
- **Bootstrap 5** + **React Bootstrap** para interfaz de usuario
- **React Router v6** para enrutamiento SPA
- **Lucide React** para iconografía moderna
- **Axios** para comunicación HTTP con APIs

### Estructura de Componentes
```
src/
├── components/           # Componentes reutilizables
│   ├── Navbar.tsx       # Barra de navegación
│   ├── ProtectedRoute.tsx # Rutas protegidas
│   ├── TaskCard.tsx     # Tarjeta de tarea
│   └── TaskForm.tsx     # Formulario de tareas
├── contexts/            # Gestión de estado global
│   ├── AuthContext.tsx  # Contexto de autenticación
│   └── TaskContext.tsx  # Contexto de tareas
├── pages/               # Páginas principales
│   ├── Login.tsx        # Página de inicio de sesión
│   ├── Register.tsx    # Página de registro
│   ├── Dashboard.tsx   # Panel principal con estadísticas
│   ├── Tasks.tsx       # Gestión de tareas
│   └── Profile.tsx     # Perfil de usuario
└── services/            # Servicios de comunicación
    ├── authService.ts   # Servicio de autenticación
    └── taskService.ts   # Servicio de tareas
```

### Funcionalidades del Frontend
- ✅ **Sistema de Autenticación Completo**
  - Registro de nuevos usuarios
  - Inicio de sesión con validación
  - Gestión de tokens JWT
  - Rutas protegidas

- ✅ **Dashboard Interactivo**
  - Estadísticas visuales de tareas
  - Métricas de productividad
  - Tareas próximas a vencer
  - Tareas vencidas

- ✅ **Gestión Completa de Tareas**
  - Crear, editar, eliminar tareas
  - Sistema de prioridades (Baja, Media, Alta, Urgente)
  - Estados de tareas (Pendiente, En Progreso, Completada, Cancelada)
  - Filtros avanzados por estado, prioridad, fecha
  - Sistema de tags para categorización

- ✅ **Gestión de Perfiles**
  - Edición de información personal
  - Actualización de datos de usuario

## 🔧 Microservicios Backend

### Auth Service (Puerto 3001)

**Tecnologías:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Joi

**Funcionalidades Implementadas:**
- Registro y autenticación de usuarios
- Generación y validación de tokens JWT
- Gestión de perfiles de usuario
- Middleware de autenticación
- Validación robusta de datos con Joi
- Hashing seguro de contraseñas con bcryptjs

**Modelo de Datos - User:**
```javascript
{
  name: String (2-50 caracteres),
  email: String (único, validado con regex),
  password: String (hasheado con bcrypt, 12 rounds),
  role: String (user|admin),
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Endpoints Disponibles:**
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Autenticación
- `GET /api/auth/profile` - Obtener perfil del usuario
- `PUT /api/auth/profile` - Actualizar perfil
- `POST /api/auth/verify` - Verificar token JWT
- `GET /health` - Health check del servicio

### Tasks Service (Puerto 3002)

**Tecnologías:** Node.js, Express.js, MongoDB, Mongoose, Axios, JWT

**Funcionalidades Implementadas:**
- CRUD completo de tareas
- Sistema de filtros avanzados
- Estadísticas y métricas de tareas
- Comunicación con Auth Service para validación
- Sistema de prioridades y estados
- Gestión de fechas de vencimiento

**Modelo de Datos - Task:**
```javascript
{
  title: String (1-100 caracteres),
  description: String (máximo 500 caracteres),
  status: String (pending|in_progress|completed|cancelled),
  priority: String (low|medium|high|urgent),
  dueDate: Date (validación de fechas futuras),
  completedAt: Date (automático al completar),
  userId: ObjectId (referencia a User),
  tags: [String] (máximo 20 caracteres cada uno),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

**Endpoints Disponibles:**
- `GET /api/tasks` - Listar tareas (con filtros avanzados)
- `POST /api/tasks` - Crear nueva tarea
- `GET /api/tasks/:id` - Obtener tarea específica
- `PUT /api/tasks/:id` - Actualizar tarea
- `DELETE /api/tasks/:id` - Eliminar tarea
- `PATCH /api/tasks/:id/complete` - Completar tarea
- `GET /api/tasks/stats` - Estadísticas de tareas
- `GET /api/tasks/upcoming` - Tareas próximas a vencer
- `GET /api/tasks/overdue` - Tareas vencidas
- `GET /health` - Health check del servicio

## 🗄️ Base de Datos

### MongoDB Configuration
- **Base de datos:** `dominaquiz`
- **Colecciones:** `users`, `tasks`
- **Índices optimizados** para consultas frecuentes
- **Validaciones a nivel de esquema** con Mongoose
- **Timestamps automáticos** (createdAt, updatedAt)

### Características de la Base de Datos
- Conexión optimizada con Mongoose ODM
- Índices compuestos para mejorar rendimiento
- Validaciones robustas de datos
- Middleware de Mongoose para operaciones automáticas
- Virtuals para cálculos dinámicos (días hasta vencimiento, estado de vencimiento)

## 🐳 DevOps y Despliegue

### Docker Compose
El proyecto incluye configuración completa de **Docker Compose** para orquestación:

```yaml
services:
  mongodb:          # Base de datos MongoDB
  auth-service:     # Microservicio de autenticación
  tasks-service:    # Microservicio de tareas
```

### Scripts de Desarrollo
- `npm run dev` - Ejecuta todos los servicios simultáneamente
- `npm run dev:auth` - Solo Auth Service
- `npm run dev:tasks` - Solo Tasks Service  
- `npm run dev:frontend` - Solo Frontend
- `npm run install:all` - Instala dependencias de todos los servicios
- `npm run build` - Construye el frontend para producción

## 🔒 Seguridad Implementada

### Medidas de Seguridad
- **JWT (JSON Web Tokens)** para autenticación stateless
- **bcryptjs** para hashing seguro de contraseñas (12 rounds)
- **Helmet** para headers de seguridad HTTP
- **CORS** configurado apropiadamente
- **Validación de entrada** con Joi en todos los endpoints
- **Middleware de autenticación** en rutas protegidas
- **Sanitización de datos** en formularios

### Validaciones
- Validación de email con regex
- Contraseñas con longitud mínima
- Validación de fechas futuras para tareas
- Sanitización de strings de entrada
- Validación de tipos de datos en MongoDB

## 📊 Características Técnicas Destacadas

### Frontend
- **Arquitectura de Contextos** para gestión de estado
- **Componentes funcionales** con hooks de React
- **TypeScript** para tipado estático y mejor DX
- **Responsive Design** con Bootstrap 5
- **Manejo de errores** robusto
- **Loading states** y feedback visual

### Backend
- **Arquitectura de microservicios** escalable
- **Separación de responsabilidades** clara
- **Patrón Repository** para acceso a datos
- **Middleware personalizado** para autenticación
- **Logging estructurado** en todos los servicios
- **Health checks** para monitoreo

### Base de Datos
- **Esquemas optimizados** con validaciones
- **Índices estratégicos** para rendimiento
- **Virtuals de Mongoose** para cálculos dinámicos
- **Middleware de Mongoose** para operaciones automáticas

## 🚀 Estado del Proyecto

### ✅ Completamente Funcional
- Arquitectura de microservicios implementada y probada
- Frontend React con TypeScript completamente desarrollado
- Backend con 2 microservicios especializados y optimizados
- Base de datos MongoDB configurada y optimizada
- Sistema de autenticación JWT robusto
- Dockerización completa para despliegue
- Documentación técnica exhaustiva
- Scripts de desarrollo automatizados

### 🎯 Listo para Producción
El proyecto está **completamente terminado** y listo para:
- Despliegue en producción
- Desarrollo adicional de funcionalidades
- Escalamiento horizontal de microservicios
- Integración con sistemas externos

## 📞 Información del Proyecto

- **Desarrollado por:** Arq. Daniel Morales Jiménez
- **Versión:** 1.0.0
- **Licencia:** MIT
- **Tecnologías:** React, Node.js, MongoDB, Docker
- **Arquitectura:** Microservicios

---

*Este proyecto demuestra implementación de buenas prácticas de desarrollo con microservicios, separación de responsabilidades, y una arquitectura escalable y mantenible.*