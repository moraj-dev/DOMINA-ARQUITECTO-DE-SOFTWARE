const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');

/**
 * Servicio de autenticación
 * Implementa la lógica de negocio para autenticación de usuarios
 */
class AuthService {
  constructor() {
    this.userRepository = new UserRepository();
    this.jwtSecret = 'clave-segura-para-realizar-prueba-de-conocimiento-arquitecto-de-software-2025';
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '24h';
  }

  /**
   * Registrar un nuevo usuario
   * @param {Object} userData - Datos del usuario
   * @returns {Promise<Object>} Usuario creado y token JWT
   */
  async register(userData) {
    try {
      // Verificar si el usuario ya existe
      const existingUser = await this.userRepository.existsByEmail(userData.email);
      if (existingUser) {
        throw new Error('Ya existe un usuario con este email');
      }

      // Crear nuevo usuario
      const user = await this.userRepository.create(userData);
      
      // Generar token JWT
      const token = this.generateToken(user._id);

      return {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        },
        token
      };
    } catch (error) {
      throw new Error(`Error en registro: ${error.message}`);
    }
  }

  /**
   * Autenticar usuario existente
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña del usuario
   * @returns {Promise<Object>} Usuario autenticado y token JWT
   */
  async login(email, password) {
    try {
      // Buscar usuario con password incluido
      const user = await this.userRepository.findByEmail(email, true);
      if (!user) {
        throw new Error('Credenciales inválidas');
      }

      // Verificar contraseña
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        throw new Error('Credenciales inválidas');
      }

      // Actualizar último login
      await user.updateLastLogin();

      // Generar token JWT
      const token = this.generateToken(user._id);

      return {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          lastLogin: user.lastLogin
        },
        token
      };
    } catch (error) {
      throw new Error(`Error en login: ${error.message}`);
    }
  }

  /**
   * Verificar token JWT
   * @param {string} token - Token JWT
   * @returns {Promise<Object>} Datos del usuario del token
   */
  async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      const user = await this.userRepository.findById(decoded.userId);
      
      if (!user) {
        throw new Error('Token inválido - usuario no encontrado');
      }

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };
    } catch (error) {
      throw new Error(`Error al verificar token: ${error.message}`);
    }
  }

  /**
   * Obtener perfil de usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Perfil del usuario
   */
  async getProfile(userId) {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
    } catch (error) {
      throw new Error(`Error al obtener perfil: ${error.message}`);
    }
  }

  /**
   * Actualizar perfil de usuario
   * @param {string} userId - ID del usuario
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Usuario actualizado
   */
  async updateProfile(userId, updateData) {
    try {
      // Filtrar campos permitidos para actualización
      const allowedFields = ['name'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      if (Object.keys(filteredData).length === 0) {
        throw new Error('No hay campos válidos para actualizar');
      }

      const user = await this.userRepository.updateById(userId, filteredData);
      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        updatedAt: user.updatedAt
      };
    } catch (error) {
      throw new Error(`Error al actualizar perfil: ${error.message}`);
    }
  }

  /**
   * Generar token JWT
   * @param {string} userId - ID del usuario
   * @returns {string} Token JWT
   */
  generateToken(userId) {
    return jwt.sign(
      { userId },
      this.jwtSecret,
      { expiresIn: this.jwtExpiresIn }
    );
  }
}

module.exports = AuthService;
