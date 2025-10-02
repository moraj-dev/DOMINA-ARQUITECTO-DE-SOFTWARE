const User = require('../models/User');

/**
 * Repository para operaciones de base de datos de usuarios
 * Implementa el patrón Repository para separar la lógica de acceso a datos
 */
class UserRepository {
  /**
   * Crear un nuevo usuario
   * @param {Object} userData - Datos del usuario
   * @returns {Promise<Object>} Usuario creado
   */
  async create(userData) {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      throw new Error(`Error al crear usuario: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por email
   * @param {string} email - Email del usuario
   * @param {boolean} includePassword - Incluir password en la respuesta
   * @returns {Promise<Object|null>} Usuario encontrado o null
   */
  async findByEmail(email, includePassword = false) {
    try {
      const query = User.findOne({ email, isActive: true });
      if (includePassword) {
        query.select('+password');
      }
      return await query.exec();
    } catch (error) {
      throw new Error(`Error al buscar usuario por email: ${error.message}`);
    }
  }

  /**
   * Buscar usuario por ID
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object|null>} Usuario encontrado o null
   */
  async findById(userId) {
    try {
      return await User.findById(userId).select('-password');
    } catch (error) {
      throw new Error(`Error al buscar usuario por ID: ${error.message}`);
    }
  }

  /**
   * Actualizar usuario
   * @param {string} userId - ID del usuario
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} Usuario actualizado o null
   */
  async updateById(userId, updateData) {
    try {
      return await User.findByIdAndUpdate(
        userId, 
        updateData, 
        { new: true, runValidators: true }
      ).select('-password');
    } catch (error) {
      throw new Error(`Error al actualizar usuario: ${error.message}`);
    }
  }

  /**
   * Eliminar usuario (soft delete)
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object|null>} Usuario eliminado o null
   */
  async deleteById(userId) {
    try {
      return await User.findByIdAndUpdate(
        userId, 
        { isActive: false }, 
        { new: true }
      ).select('-password');
    } catch (error) {
      throw new Error(`Error al eliminar usuario: ${error.message}`);
    }
  }

  /**
   * Verificar si existe un usuario con el email dado
   * @param {string} email - Email a verificar
   * @returns {Promise<boolean>} True si existe, false si no
   */
  async existsByEmail(email) {
    try {
      const count = await User.countDocuments({ email, isActive: true });
      return count > 0;
    } catch (error) {
      throw new Error(`Error al verificar existencia de usuario: ${error.message}`);
    }
  }

  /**
   * Obtener todos los usuarios activos (paginado)
   * @param {number} page - Página actual
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} Usuarios y metadatos de paginación
   */
  async findAll(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      const [users, total] = await Promise.all([
        User.find({ isActive: true })
          .select('-password')
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 }),
        User.countDocuments({ isActive: true })
      ]);

      return {
        users,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw new Error(`Error al obtener usuarios: ${error.message}`);
    }
  }
}

module.exports = UserRepository;
