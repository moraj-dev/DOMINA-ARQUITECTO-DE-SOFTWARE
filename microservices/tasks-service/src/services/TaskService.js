const TaskRepository = require('../repositories/TaskRepository');
const AuthService = require('./AuthService');

/**
 * Servicio de gestión de tareas
 * Implementa la lógica de negocio para tareas
 */
class TaskService {
  constructor() {
    this.taskRepository = new TaskRepository();
    this.authService = new AuthService();
  }

  /**
   * Crear una nueva tarea
   * @param {string} userId - ID del usuario
   * @param {Object} taskData - Datos de la tarea
   * @returns {Promise<Object>} Tarea creada
   */
  async createTask(userId, taskData) {
    try {
      // Verificar que el usuario existe (comentado temporalmente)
      // await this.authService.verifyUserExists(userId);

      const task = await this.taskRepository.create({
        ...taskData,
        userId
      });

      return {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        tags: task.tags,
        userId: task.userId,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt
      };
    } catch (error) {
      throw new Error(`Error al crear tarea: ${error.message}`);
    }
  }

  /**
   * Obtener tarea por ID
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Tarea encontrada
   */
  async getTaskById(taskId, userId) {
    try {
      const task = await this.taskRepository.findById(taskId, userId);
      
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      return {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt: task.completedAt,
        tags: task.tags,
        userId: task.userId,
        daysUntilDue: task.daysUntilDue,
        isOverdue: task.isOverdue,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt
      };
    } catch (error) {
      throw new Error(`Error al obtener tarea: ${error.message}`);
    }
  }

  /**
   * Obtener tareas de un usuario
   * @param {string} userId - ID del usuario
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Página actual
   * @param {number} limit - Límite de resultados
   * @returns {Promise<Object>} Tareas y metadatos de paginación
   */
  async getUserTasks(userId, filters = {}, page = 1, limit = 10) {
    try {
      const result = await this.taskRepository.findByUserId(userId, filters, page, limit);
      
      return {
        tasks: result.tasks.map(task => ({
          id: task._id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
          completedAt: task.completedAt,
          tags: task.tags,
          daysUntilDue: task.daysUntilDue,
          isOverdue: task.isOverdue,
          createdAt: task.createdAt,
          updatedAt: task.updatedAt
        })),
        pagination: result.pagination
      };
    } catch (error) {
      throw new Error(`Error al obtener tareas: ${error.message}`);
    }
  }

  /**
   * Actualizar tarea
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Tarea actualizada
   */
  async updateTask(taskId, userId, updateData) {
    try {
      // Filtrar campos permitidos para actualización
      const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      if (Object.keys(filteredData).length === 0) {
        throw new Error('No hay campos válidos para actualizar');
      }

      const task = await this.taskRepository.updateById(taskId, userId, filteredData);
      
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      return {
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt: task.completedAt,
        tags: task.tags,
        daysUntilDue: task.daysUntilDue,
        isOverdue: task.isOverdue,
        updatedAt: task.updatedAt
      };
    } catch (error) {
      throw new Error(`Error al actualizar tarea: ${error.message}`);
    }
  }

  /**
   * Eliminar tarea
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Confirmación de eliminación
   */
  async deleteTask(taskId, userId) {
    try {
      const task = await this.taskRepository.deleteById(taskId, userId);
      
      if (!task) {
        throw new Error('Tarea no encontrada');
      }

      return {
        message: 'Tarea eliminada exitosamente',
        id: task._id
      };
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
      return await this.taskRepository.getTaskStats(userId);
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
      const tasks = await this.taskRepository.getUpcomingTasks(userId, days);
      
      return tasks.map(task => ({
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        daysUntilDue: task.daysUntilDue,
        isOverdue: task.isOverdue
      }));
    } catch (error) {
      throw new Error(`Error al obtener tareas próximas: ${error.message}`);
    }
  }

  /**
   * Obtener tareas vencidas de un usuario
   * @param {string} userId - ID del usuario
   * @returns {Promise<Array>} Tareas vencidas
   */
  async getOverdueTasks(userId) {
    try {
      const tasks = await this.taskRepository.getOverdueTasks(userId);
      
      return tasks.map(task => ({
        id: task._id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        daysUntilDue: task.daysUntilDue,
        isOverdue: task.isOverdue
      }));
    } catch (error) {
      throw new Error(`Error al obtener tareas vencidas: ${error.message}`);
    }
  }

  /**
   * Marcar tarea como completada
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario
   * @returns {Promise<Object>} Tarea actualizada
   */
  async completeTask(taskId, userId) {
    try {
      return await this.updateTask(taskId, userId, { status: 'completed' });
    } catch (error) {
      throw new Error(`Error al completar tarea: ${error.message}`);
    }
  }

  /**
   * Cambiar prioridad de tarea
   * @param {string} taskId - ID de la tarea
   * @param {string} userId - ID del usuario
   * @param {string} priority - Nueva prioridad
   * @returns {Promise<Object>} Tarea actualizada
   */
  async changeTaskPriority(taskId, userId, priority) {
    try {
      const validPriorities = ['low', 'medium', 'high', 'urgent'];
      if (!validPriorities.includes(priority)) {
        throw new Error('Prioridad inválida');
      }

      return await this.updateTask(taskId, userId, { priority });
    } catch (error) {
      throw new Error(`Error al cambiar prioridad: ${error.message}`);
    }
  }
}

module.exports = TaskService;
