const mongoose = require('mongoose');

/**
 * Configuración de conexión a MongoDB para el servicio de tareas
 * Implementa el patrón Singleton para la conexión
 */
class DatabaseConfig {
  constructor() {
    this.isConnected = false;
  }

  /**
   * Conectar a la base de datos MongoDB
   * @returns {Promise<void>}
   */
  async connect() {
    try {
      if (this.isConnected) {
        console.log('MongoDB ya está conectado (Tasks Service)');
        return;
      }

      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dominaquiz';
      
      const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10, // Mantener hasta 10 conexiones en el pool
        serverSelectionTimeoutMS: 5000, // Mantener intentando por 5 segundos
        socketTimeoutMS: 45000, // Cerrar sockets después de 45 segundos de inactividad
        //bufferMaxEntries: 0, // Deshabilitar mongoose buffering
        //bufferCommands: false, // Deshabilitar mongoose buffering
      };

      await mongoose.connect(mongoUri, options);
      
      this.isConnected = true;
      console.log('✅ MongoDB conectado exitosamente (Tasks Service)');
      
      // Configurar eventos de conexión
      this.setupConnectionEvents();
      
    } catch (error) {
      console.error('❌ Error al conectar con MongoDB (Tasks Service):', error.message);
      this.isConnected = false;
      process.exit(1);
    }
  }

  /**
   * Configurar eventos de conexión
   */
  setupConnectionEvents() {
    const db = mongoose.connection;

    db.on('error', (error) => {
      console.error('❌ Error de conexión MongoDB (Tasks Service):', error);
      this.isConnected = false;
    });

    db.on('disconnected', () => {
      console.warn('⚠️ MongoDB desconectado (Tasks Service)');
      this.isConnected = false;
    });

    db.on('reconnected', () => {
      console.log('✅ MongoDB reconectado (Tasks Service)');
      this.isConnected = true;
    });

    // Manejar cierre graceful
    process.on('SIGINT', async () => {
      await this.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      await this.disconnect();
      process.exit(0);
    });
  }

  /**
   * Desconectar de la base de datos
   * @returns {Promise<void>}
   */
  async disconnect() {
    try {
      if (this.isConnected) {
        await mongoose.connection.close();
        this.isConnected = false;
        console.log('✅ MongoDB desconectado exitosamente (Tasks Service)');
      }
    } catch (error) {
      console.error('❌ Error al desconectar MongoDB (Tasks Service):', error.message);
    }
  }

  /**
   * Obtener estado de la conexión
   * @returns {boolean}
   */
  getConnectionStatus() {
    return this.isConnected && mongoose.connection.readyState === 1;
  }
}

module.exports = new DatabaseConfig();
