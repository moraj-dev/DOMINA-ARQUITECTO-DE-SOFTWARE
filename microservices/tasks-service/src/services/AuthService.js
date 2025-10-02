const axios = require('axios');

/**
 * Servicio de comunicación con el microservicio de autenticación
 * Implementa el patrón de comunicación entre microservicios
 */
class AuthService {
  constructor() {
    this.authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
  }

  /**
   * Verificar token JWT con el servicio de autenticación
   * @param {string} token - Token JWT
   * @returns {Promise<Object>} Datos del usuario del token
   */
  async verifyToken(token) {
    try {
      const response = await axios.post(`${this.authServiceUrl}/api/auth/verify`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000 // 5 segundos de timeout
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Token inválido');
      }
    } catch (error) {
      if (error.response) {
        throw new Error(error.response.data.message || 'Error de autenticación');
      } else if (error.code === 'ECONNREFUSED') {
        throw new Error('Servicio de autenticación no disponible');
      } else {
        throw new Error('Error al verificar token');
      }
    }
  }

  /**
   * Verificar que un usuario existe
   * @param {string} userId - ID del usuario
   * @returns {Promise<boolean>} True si el usuario existe
   */
  async verifyUserExists(userId) {
    try {
      // En una implementación más robusta, aquí haríamos una llamada al servicio de auth
      // Por ahora, simplemente validamos que el ID tenga el formato correcto
      if (!userId || typeof userId !== 'string' || userId.length !== 24) {
        throw new Error('ID de usuario inválido');
      }
      return true;
    } catch (error) {
      throw new Error(`Error al verificar usuario: ${error.message}`);
    }
  }

  /**
   * Obtener información del usuario
   * @param {string} token - Token JWT
   * @returns {Promise<Object>} Información del usuario
   */
  async getUserInfo(token) {
    try {
      const response = await axios.get(`${this.authServiceUrl}/api/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Error al obtener información del usuario');
      }
    } catch (error) {
      if (error.response) {
        throw new Error(error.response.data.message || 'Error al obtener información del usuario');
      } else if (error.code === 'ECONNREFUSED') {
        throw new Error('Servicio de autenticación no disponible');
      } else {
        throw new Error('Error al obtener información del usuario');
      }
    }
  }
}

module.exports = AuthService;
