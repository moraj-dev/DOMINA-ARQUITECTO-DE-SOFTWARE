const AuthService = require('../services/AuthService');

/**
 * Middleware de autenticación
 * Verifica y valida tokens JWT en las peticiones
 */
class AuthMiddleware {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Middleware para verificar token JWT
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Next middleware function
   */
  async authenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Token de acceso requerido'
        });
      }

      const token = authHeader.substring(7); // Remover 'Bearer ' del inicio
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Token de acceso requerido'
        });
      }

      // Verificar token
      const user = await this.authService.verifyToken(token);
      
      // Agregar información del usuario al request
      req.user = user;
      next();
    } catch (error) {
      console.error('Error en autenticación:', error);
      res.status(401).json({
        success: false,
        message: 'Token inválido o expirado'
      });
    }
  }

  /**
   * Middleware opcional para verificar token JWT
   * No falla si no hay token, pero agrega usuario si existe
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Next middleware function
   */
  async optionalAuthenticate(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
      }

      const token = authHeader.substring(7);
      
      if (!token) {
        return next();
      }

      // Verificar token
      const user = await this.authService.verifyToken(token);
      
      // Agregar información del usuario al request
      req.user = user;
      next();
    } catch (error) {
      // En caso de error, continuar sin usuario autenticado
      console.warn('Token inválido en autenticación opcional:', error.message);
      next();
    }
  }

  /**
   * Middleware para verificar roles de usuario
   * @param {Array} allowedRoles - Roles permitidos
   * @returns {Function} Middleware function
   */
  authorize(allowedRoles = []) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Autenticación requerida'
        });
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado - permisos insuficientes'
        });
      }

      next();
    };
  }
}

module.exports = new AuthMiddleware();
