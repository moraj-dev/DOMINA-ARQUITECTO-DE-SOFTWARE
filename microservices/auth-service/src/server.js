require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const databaseConfig = require('./config/database');
const authRoutes = require('./routes/authRoutes');

/**
 * Servidor del microservicio de autenticación
 * Configuración y arranque del servidor Express
 */
class AuthServer {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3001;
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Configurar middleware de la aplicación
   */
  setupMiddleware() {
    // Seguridad
    this.app.use(helmet());
    
    // CORS
    this.app.use(cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }));

    // Rate limiting eliminado para desarrollo

    // Parseo de JSON
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Logging de requests
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - IP: ${req.ip}`);
      next();
    });
  }

  /**
   * Configurar rutas de la aplicación
   */
  setupRoutes() {
    // Ruta de salud
    this.app.get('/health', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Auth Service está funcionando correctamente',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: databaseConfig.getConnectionStatus() ? 'conectado' : 'desconectado'
      });
    });

    // Ruta raíz
    this.app.get('/', (req, res) => {
      res.status(200).json({
        success: true,
        message: 'Microservicio de Autenticación - DominaQuiz',
        version: '1.0.0',
        endpoints: {
          health: '/health',
          auth: '/api/auth'
        }
      });
    });

    // Rutas de autenticación
    this.app.use('/api/auth', authRoutes);

    // Ruta 404
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        message: 'Endpoint no encontrado',
        path: req.originalUrl
      });
    });
  }

  /**
   * Configurar manejo de errores
   */
  setupErrorHandling() {
    // Middleware de manejo de errores
    this.app.use((error, req, res, next) => {
      console.error('Error no manejado:', error);

      // Error de validación de JSON
      if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
          success: false,
          message: 'JSON inválido en el cuerpo de la petición'
        });
      }

      // Error de límite de tamaño
      if (error.type === 'entity.too.large') {
        return res.status(413).json({
          success: false,
          message: 'El cuerpo de la petición es demasiado grande'
        });
      }

      // Error genérico del servidor
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    });

    // Manejo de errores no capturados
    process.on('uncaughtException', (error) => {
      console.error('Excepción no capturada:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('Promesa rechazada no manejada:', reason);
      process.exit(1);
    });
  }

  /**
   * Iniciar el servidor
   */
  async start() {
    try {
      // Conectar a la base de datos
      await databaseConfig.connect();

      // Iniciar servidor
      this.app.listen(this.port, () => {
        console.log(`🚀 Auth Service ejecutándose en puerto ${this.port}`);
        console.log(`📊 Health check: http://localhost:${this.port}/health`);
        console.log(`🔐 Auth endpoints: http://localhost:${this.port}/api/auth`);
      });
    } catch (error) {
      console.error('❌ Error al iniciar el servidor:', error);
      process.exit(1);
    }
  }

  /**
   * Detener el servidor
   */
  async stop() {
    try {
      await databaseConfig.disconnect();
      console.log('✅ Servidor detenido correctamente');
    } catch (error) {
      console.error('❌ Error al detener el servidor:', error);
    }
  }
}

// Crear e iniciar servidor
const server = new AuthServer();

// Iniciar servidor si este archivo se ejecuta directamente
if (require.main === module) {
  server.start();
}

module.exports = server;
