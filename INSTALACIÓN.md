# Guía de Instalación - DominaQuiz

Esta guía te llevará paso a paso para instalar y configurar la aplicación DominaQuiz en tu máquina local.

## 📋 Prerrequisitos del Sistema

### 1. Node.js y npm
**Versiones requeridas:**
- **Node.js:** versión 16 o superior
- **npm:** versión 8 o superior

**Verificar instalación:**
```bash
node --version  # Debe mostrar v16.x.x o superior
npm --version   # Debe mostrar 8.x.x o superior
```

**Instalación por sistema operativo:**

**Ubuntu/Debian:**
```bash
# Actualizar repositorios
sudo apt update

# Instalar Node.js y npm
sudo apt install nodejs npm

# Verificar instalación
node --version
npm --version
```

**macOS (con Homebrew):**
```bash
# Instalar Homebrew si no está instalado
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar Node.js
brew install node

# Verificar instalación
node --version
npm --version
```

**Windows:**
1. Descargar Node.js desde [nodejs.org](https://nodejs.org/)
2. Ejecutar el instalador
3. Seguir las instrucciones del asistente
4. Verificar instalación:
```cmd
node --version
npm --version
```

### 2. MongoDB
**Versión requerida:** MongoDB 5.0 o superior

**Ubuntu/Debian:**
```bash
# Importar clave pública de MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Crear archivo de lista para MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Actualizar repositorios
sudo apt update

# Instalar MongoDB
sudo apt install -y mongodb-org

# Iniciar MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verificar instalación
mongod --version
```

**macOS (con Homebrew):**
```bash
# Instalar MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Iniciar MongoDB
brew services start mongodb/brew/mongodb-community

# Verificar instalación
mongod --version
```

**Windows:**
1. Descargar MongoDB Community Server desde [mongodb.com](https://www.mongodb.com/try/download/community)
2. Ejecutar el instalador
3. Seleccionar "Complete" installation
4. Instalar MongoDB Compass (opcional)
5. Verificar instalación:
```cmd
mongod --version
```

### 3. Git (Opcional)
**Para clonar el repositorio:**

**Ubuntu/Debian:**
```bash
sudo apt install git
```

**macOS:**
```bash
brew install git
```

**Windows:**
Descargar desde [git-scm.com](https://git-scm.com/)

## 🚀 Instalación del Proyecto

### Paso 1: Preparar el Entorno

1. **Crear directorio del proyecto:**
```bash
mkdir domina-quiz-app
cd domina-quiz-app
```

2. **Iniciar MongoDB:**
```bash
# Ubuntu/Debian
sudo systemctl start mongod

# macOS
brew services start mongodb/brew/mongodb-community

# Windows
net start MongoDB
```

3. **Verificar que MongoDB esté funcionando:**
```bash
# Conectar a MongoDB
mongosh

# En la consola de MongoDB, ejecutar:
db.adminCommand('ismaster')
# Debe retornar: { "ismaster" : true, ... }

# Salir de MongoDB
exit
```

### Paso 2: Configurar Microservicios

#### 2.1 Auth Service

1. **Crear estructura de directorios:**
```bash
mkdir -p microservices/auth-service/src/{models,repositories,services,controllers,validators,middleware,routes,config}
```

2. **Configurar package.json:**
```bash
cd microservices/auth-service
npm init -y
```

3. **Instalar dependencias:**
```bash
npm install express mongoose bcryptjs jsonwebtoken cors helmet express-rate-limit joi dotenv
npm install --save-dev nodemon jest supertest
```

4. **Crear archivo .env:**
```bash
cat > .env << EOF
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/dominaquiz
JWT_SECRET=tu-clave-secreta-super-segura-cambiar-en-produccion
JWT_EXPIRES_IN=24h
EOF
```

#### 2.2 Tasks Service

1. **Crear estructura de directorios:**
```bash
cd ../tasks-service
mkdir -p src/{models,repositories,services,controllers,validators,middleware,routes,config}
```

2. **Configurar package.json:**
```bash
npm init -y
```

3. **Instalar dependencias:**
```bash
npm install express mongoose axios cors helmet express-rate-limit joi dotenv jsonwebtoken
npm install --save-dev nodemon jest supertest
```

4. **Crear archivo .env:**
```bash
cat > .env << EOF
NODE_ENV=development
PORT=3002
MONGODB_URI=mongodb://localhost:27017/dominaquiz
AUTH_SERVICE_URL=http://localhost:3001
EOF
```

### Paso 3: Configurar Frontend

1. **Crear aplicación React:**
```bash
cd ../../frontend
npx create-react-app . --template typescript
```

2. **Instalar dependencias adicionales:**
```bash
npm install axios bootstrap react-bootstrap react-router-dom lucide-react
npm install --save-dev @types/react-router-dom
```

3. **Crear archivo .env:**
```bash
cat > .env << EOF
REACT_APP_AUTH_SERVICE_URL=http://localhost:3001
REACT_APP_TASKS_SERVICE_URL=http://localhost:3002
EOF
```

### Paso 4: Configurar Scripts de Desarrollo

1. **Crear package.json raíz:**
```bash
cd ..
cat > package.json << EOF
{
  "name": "domina-quiz-app",
  "version": "1.0.0",
  "description": "Aplicación de gestión de usuarios y tareas con microservicios",
  "scripts": {
    "dev": "concurrently \"npm run dev:auth\" \"npm run dev:tasks\" \"npm run dev:frontend\"",
    "dev:auth": "cd microservices/auth-service && npm run dev",
    "dev:tasks": "cd microservices/tasks-service && npm run dev",
    "dev:frontend": "cd frontend && npm start",
    "install:all": "npm install && cd microservices/auth-service && npm install && cd ../tasks-service && npm install && cd ../../frontend && npm install",
    "build": "cd frontend && npm run build"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
EOF
```

2. **Instalar dependencias raíz:**
```bash
npm install
```

## 🐳 Instalación con Docker (Alternativa)

### Prerrequisitos Docker
- **Docker:** versión 20.10 o superior
- **Docker Compose:** versión 2.0 o superior

**Instalar Docker:**

**Ubuntu/Debian:**
```bash
# Actualizar repositorios
sudo apt update

# Instalar dependencias
sudo apt install apt-transport-https ca-certificates curl gnupg lsb-release

# Agregar clave GPG oficial de Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# Agregar repositorio de Docker
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Verificar instalación
docker --version
docker compose version
```

**macOS:**
1. Descargar Docker Desktop desde [docker.com](https://www.docker.com/products/docker-desktop)
2. Instalar la aplicación
3. Verificar instalación:
```bash
docker --version
docker compose version
```

**Windows:**
1. Descargar Docker Desktop desde [docker.com](https://www.docker.com/products/docker-desktop)
2. Instalar la aplicación
3. Verificar instalación:
```cmd
docker --version
docker compose version
```

### Configuración Docker

1. **Crear docker-compose.yml:**
```bash
cat > docker-compose.yml << EOF
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    container_name: domina-quiz-mongodb
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
      MONGO_INITDB_DATABASE: dominaquiz
    volumes:
      - mongodb_data:/data/db
    networks:
      - domina-quiz-network

  auth-service:
    build: ./microservices/auth-service
    container_name: domina-quiz-auth
    restart: unless-stopped
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: development
      PORT: 3001
      MONGODB_URI: mongodb://admin:password123@mongodb:27017/dominaquiz?authSource=admin
      JWT_SECRET: your-super-secret-jwt-key-change-in-production
    depends_on:
      - mongodb
    networks:
      - domina-quiz-network

  tasks-service:
    build: ./microservices/tasks-service
    container_name: domina-quiz-tasks
    restart: unless-stopped
    ports:
      - "3002:3002"
    environment:
      NODE_ENV: development
      PORT: 3002
      MONGODB_URI: mongodb://admin:password123@mongodb:27017/dominaquiz?authSource=admin
      AUTH_SERVICE_URL: http://auth-service:3001
    depends_on:
      - mongodb
      - auth-service
    networks:
      - domina-quiz-network

volumes:
  mongodb_data:

networks:
  domina-quiz-network:
    driver: bridge
EOF
```

2. **Crear Dockerfiles:**

**Auth Service Dockerfile:**
```bash
mkdir -p microservices/auth-service
cat > microservices/auth-service/Dockerfile << EOF
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["npm", "start"]
EOF
```

**Tasks Service Dockerfile:**
```bash
mkdir -p microservices/tasks-service
cat > microservices/tasks-service/Dockerfile << EOF
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3002

CMD ["npm", "start"]
EOF
```

## 🔧 Configuración de Variables de Entorno

### Variables de Entorno por Servicio

#### Auth Service (.env)
```env
NODE_ENV=development|production
PORT=3001
MONGODB_URI=mongodb://usuario:password@host:puerto/database
JWT_SECRET=clave-secreta-para-firmar-tokens-jwt
JWT_EXPIRES_IN=24h|7d|30d
```

#### Tasks Service (.env)
```env
NODE_ENV=development|production
PORT=3002
MONGODB_URI=mongodb://usuario:password@host:puerto/database
AUTH_SERVICE_URL=http://localhost:3001
```

#### Frontend (.env)
```env
REACT_APP_AUTH_SERVICE_URL=http://localhost:3001
REACT_APP_TASKS_SERVICE_URL=http://localhost:3002
```

## 🚀 Ejecución del Proyecto

### Opción 1: Desarrollo Local

1. **Instalar todas las dependencias:**
```bash
npm run install:all
```

2. **Iniciar todos los servicios:**
```bash
npm run dev
```

3. **Verificar servicios:**
- Frontend: http://localhost:3000
- Auth Service: http://localhost:3001/health
- Tasks Service: http://localhost:3002/health

### Opción 2: Con Docker

1. **Construir y ejecutar con Docker Compose:**
```bash
docker compose up -d
```

2. **Verificar contenedores:**
```bash
docker compose ps
```

3. **Ver logs:**
```bash
docker compose logs -f
```

## 🧪 Verificación de la Instalación

### 1. Verificar Servicios
```bash
# Verificar Auth Service
curl http://localhost:3001/health

# Verificar Tasks Service
curl http://localhost:3002/health

# Verificar Frontend
curl http://localhost:3000
```

### 2. Verificar Base de Datos
```bash
# Conectar a MongoDB
mongosh

# Seleccionar base de datos
use dominaquiz

# Verificar colecciones
show collections

# Salir
exit
```

### 3. Prueba de Funcionalidad
1. Abrir navegador en http://localhost:3000
2. Registrar un nuevo usuario
3. Iniciar sesión
4. Crear una tarea
5. Verificar dashboard

## 🐛 Solución de Problemas Comunes

### Error: Puerto en uso
```bash
# Verificar qué proceso usa el puerto
lsof -i :3001
lsof -i :3002
lsof -i :3000

# Terminar proceso
kill -9 <PID>
```

### Error: MongoDB no conecta
```bash
# Verificar que MongoDB esté ejecutándose
sudo systemctl status mongod

# Reiniciar MongoDB
sudo systemctl restart mongod

# Verificar logs
sudo journalctl -u mongod
```

### Error: Dependencias
```bash
# Limpiar caché de npm
npm cache clean --force

# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error: Docker
```bash
# Verificar que Docker esté ejecutándose
docker --version
docker compose version

# Reiniciar Docker
sudo systemctl restart docker

# Limpiar contenedores
docker compose down
docker compose up -d
```

## 📞 Soporte

Si encuentras problemas durante la instalación:

1. Verificar que todas las dependencias estén instaladas correctamente
2. Revisar los logs de los servicios
3. Verificar que los puertos estén disponibles
4. Asegurar que MongoDB esté ejecutándose

---

*Esta guía cubre todos los aspectos necesarios para instalar y ejecutar DominaQuiz en cualquier entorno de desarrollo.*
