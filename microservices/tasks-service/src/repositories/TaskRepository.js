const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * Repository para operaciones de base de datos de tareas
 * Implementa el patrón Repository para separar la lógica de acceso a datos
 */
class TaskRepository {
  /**
   * Crear una nueva tarea
   * @param {Object} taskData - Datos de la tarea
   * @returns {Promise<Object>} Tarea creada
   */
  async create(taskData) {
    try {
      const task = new Task(taskData);
      return await task.save();
    } catch (error) {
      throw new Error(`Error al crear tarea: ${error.message}`);
    }
  }

  /**
   * Buscar tarea por ID
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario (para verificar propiedad)
   * @returns {Promise<Object|null>} Tarea encontrada o null
   */
  async findById(taskId, userId) {
    try {
      return await Task.findOne({ 
        _id: taskId, 
        userId, 
        isActive: true 
      });
    } catch (error) {
      throw new Error(`Error al buscar tarea por ID: ${error.message}`);
    }
  }

  /**
   * Obtener todas las tareas de un usuario (paginado)
   * @param {string} userId - ID del usuario
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Página actual
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} Tareas y metadatos de paginación
   */
  async findByUserId(userId, filters = {}, page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      
      // Construir query de filtros
      const query = { userId, isActive: true };
      
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.priority) {
        query.priority = filters.priority;
      }
      
      if (filters.search) {
        query.$or = [
          { title: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } }
        ];
      }
      
      if (filters.tags && filters.tags.length > 0) {
        query.tags = { $in: filters.tags };
      }
      
      if (filters.dueDateFrom || filters.dueDateTo) {
        query.dueDate = {};
        if (filters.dueDateFrom) {
          query.dueDate.$gte = new Date(filters.dueDateFrom);
        }
        if (filters.dueDateTo) {
          query.dueDate.$lte = new Date(filters.dueDateTo);
        }
      }

      // Ordenamiento
      let sort = { createdAt: -1 };
      if (filters.sortBy) {
        const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;
        sort = { [filters.sortBy]: sortOrder };
      }

      const [tasks, total] = await Promise.all([
        Task.find(query)
          .sort(sort)
          .skip(skip)
          .limit(limit),
        Task.countDocuments(query)
      ]);

      return {
        tasks,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalTasks: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    } catch (error) {
      throw new Error(`Error al obtener tareas: ${error.message}`);
    }
  }

  /**
   * Actualizar tarea
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario (para verificar propiedad)
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} Tarea actualizada o null
   */
  async updateById(taskId, userId, updateData) {
    try {
      return await Task.findOneAndUpdate(
        { _id: taskId, userId, isActive: true },
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error al actualizar tarea: ${error.message}`);
    }
  }

  /**
   * Eliminar tarea (soft delete)
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario (para verificar propiedad)
   * @returns {Promise<Object|null>} Tarea eliminada o null
   */
  async deleteById(taskId, userId) {
    try {
      return await Task.findOneAndUpdate(
        { _id: taskId, userId, isActive: true },
        { isActive: false },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error al eliminar tarea: ${error.message}`);
    }
  }

  /**
   * Obtener estadísticas de tareas de un usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Estadísticas de tareas
   */
  async getTaskStats(userId) {
    try {
      const stats = await Task.aggregate([
        {
          $match: { userId: new mongoose.Types.ObjectId(userId), isActive: true }
        },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
            },
            pending: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            },
            inProgress: {
              $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
            },
            cancelled: {
              $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
            },
            overdue: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ['$dueDate', null] },
                      { $lt: ['$dueDate', new Date()] },
                      { $ne: ['$status', 'completed'] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        }
      ]);

      const result = stats[0] || {
        total: 0,
        completed: 0,
        pending: 0,
        inProgress: 0,
        cancelled: 0,
        overdue: 0
      };

      result.completionRate = result.total > 0 
        ? Math.round((result.completed / result.total) * 100) 
        : 0;

      return result;
    } catch (error) {
      throw new Error(`Error al obtener estadísticas: ${error.message}`);
    }
  }

  /**
   * Obtener tareas próximas a vencer
   * @param {string} userId - ID del usuario
   * @param {number} days - Días de anticipación
   * @returns {Promise<Array>} Tareas próximas a vencer
   */
  async getUpcomingTasks(userId, days = 7) {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);

      return await Task.find({
        userId,
        isActive: true,
        status: { $nin: ['completed', 'cancelled'] },
        dueDate: {
          $gte: new Date(),
          $lte: futureDate
        }
      }).sort({ dueDate: 1 });
    } catch (error) {
      throw new Error(`Error al obtener tareas próximas: ${error.message}`);
    }
  }

  /**
   * Obtener todas las tareas vencidas de un usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Array>} Tareas vencidas
   */
  async getOverdueTasks(userId) {
    try {
      return await Task.find({
        userId,
        isActive: true,
        status: { $nin: ['completed', 'cancelled'] },
        dueDate: { $lt: new Date() }
      }).sort({ dueDate: 1 });
    } catch (error) {
      throw new Error(`Error al obtener tareas vencidas: ${error.message}`);
    }
  }
}

module.exports = TaskRepository;
