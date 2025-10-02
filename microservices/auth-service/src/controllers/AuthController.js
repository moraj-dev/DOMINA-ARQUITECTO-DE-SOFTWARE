const AuthService = require('../services/AuthService');
const { validateRegistration, validateLogin } = require('../validators/authValidator');

/**
 * Controlador de autenticación
 * Maneja las peticiones HTTP relacionadas con autenticación
 */
class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Registrar nuevo usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async register(req, res) {
    try {
      // Validar datos de entrada
      const { error, value } = validateRegistration(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Datos de entrada inválidos',
          errors: error.details.map(detail => detail.message)
        });
      }

      const result = await this.authService.register(value);

      res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: result
      });
    } catch (error) {
      console.error('Error en registro:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Autenticar usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async login(req, res) {
    try {
      // Validar datos de entrada
      const { error, value } = validateLogin(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Datos de entrada inválidos',
          errors: error.details.map(detail => detail.message)
        });
      }

      const result = await this.authService.login(value.email, value.password);

      res.status(200).json({
        success: true,
        message: 'Login exitoso',
        data: result
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener perfil del usuario autenticado
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getProfile(req, res) {
    try {
      const userId = req.user.id;
      const profile = await this.authService.getProfile(userId);

      res.status(200).json({
        success: true,
        message: 'Perfil obtenido exitosamente',
        data: profile
      });
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      res.status(404).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Actualizar perfil del usuario autenticado
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updateData = req.body;

      const updatedProfile = await this.authService.updateProfile(userId, updateData);

      res.status(200).json({
        success: true,
        message: 'Perfil actualizado exitosamente',
        data: updatedProfile
      });
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Verificar token JWT
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async verifyToken(req, res) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Token no proporcionado'
        });
      }

      const user = await this.authService.verifyToken(token);

      res.status(200).json({
        success: true,
        message: 'Token válido',
        data: user
      });
    } catch (error) {
      console.error('Error al verificar token:', error);
      res.status(401).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Logout (invalidar token)
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async logout(req, res) {
    try {
      // En una implementación más robusta, aquí se invalidaría el token
      // Por ahora, simplemente confirmamos el logout
      res.status(200).json({
        success: true,
        message: 'Logout exitoso'
      });
    } catch (error) {
      console.error('Error en logout:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = AuthController;
