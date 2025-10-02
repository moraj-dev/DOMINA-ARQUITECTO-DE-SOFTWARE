const TaskService = require('../services/TaskService');
const { validateTaskCreation, validateTaskUpdate } = require('../validators/taskValidator');

/**
 * Controlador de tareas
 * Maneja las peticiones HTTP relacionadas con tareas
 */
class TaskController {
  constructor() {
    this.taskService = new TaskService();
  }

  /**
   * Crear nueva tarea
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async createTask(req, res) {
    try {
      const userId = req.user.id;
      
      // Validar datos de entrada
      const { error, value } = validateTaskCreation(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Datos de entrada inválidos',
          errors: error.details.map(detail => detail.message)
        });
      }

      const task = await this.taskService.createTask(userId, value);

      res.status(201).json({
        success: true,
        message: 'Tarea creada exitosamente',
        data: task
      });
    } catch (error) {
      console.error('Error al crear tarea:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener tarea por ID
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getTaskById(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.user.id;

      const task = await this.taskService.getTaskById(taskId, userId);

      res.status(200).json({
        success: true,
        message: 'Tarea obtenida exitosamente',
        data: task
      });
    } catch (error) {
      console.error('Error al obtener tarea:', error);
      const statusCode = error.message.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener tareas del usuario
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getUserTasks(req, res) {
    try {
      const userId = req.user.id;
      const {
        page = 1,
        limit = 10,
        status,
        priority,
        search,
        tags,
        dueDateFrom,
        dueDateTo,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const filters = {
        status,
        priority,
        search,
        tags: tags ? tags.split(',') : undefined,
        dueDateFrom,
        dueDateTo,
        sortBy,
        sortOrder
      };

      // Remover filtros undefined
      Object.keys(filters).forEach(key => {
        if (filters[key] === undefined) {
          delete filters[key];
        }
      });

      const result = await this.taskService.getUserTasks(
        userId, 
        filters, 
        parseInt(page), 
        parseInt(limit)
      );

      res.status(200).json({
        success: true,
        message: 'Tareas obtenidas exitosamente',
        data: result
      });
    } catch (error) {
      console.error('Error al obtener tareas:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Actualizar tarea
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async updateTask(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.user.id;

      // Validar datos de entrada
      const { error, value } = validateTaskUpdate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Datos de entrada inválidos',
          errors: error.details.map(detail => detail.message)
        });
      }

      const task = await this.taskService.updateTask(taskId, userId, value);

      res.status(200).json({
        success: true,
        message: 'Tarea actualizada exitosamente',
        data: task
      });
    } catch (error) {
      console.error('Error al actualizar tarea:', error);
      const statusCode = error.message.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Eliminar tarea
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async deleteTask(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.user.id;

      const result = await this.taskService.deleteTask(taskId, userId);

      res.status(200).json({
        success: true,
        message: result.message,
        data: { id: result.id }
      });
    } catch (error) {
      console.error('Error al eliminar tarea:', error);
      const statusCode = error.message.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener estadísticas de tareas
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getTaskStats(req, res) {
    try {
      const userId = req.user.id;

      const stats = await this.taskService.getTaskStats(userId);

      res.status(200).json({
        success: true,
        message: 'Estadísticas obtenidas exitosamente',
        data: stats
      });
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener tareas próximas a vencer
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getUpcomingTasks(req, res) {
    try {
      const userId = req.user.id;
      const { days = 7 } = req.query;

      const tasks = await this.taskService.getUpcomingTasks(userId, parseInt(days));

      res.status(200).json({
        success: true,
        message: 'Tareas próximas obtenidas exitosamente',
        data: tasks
      });
    } catch (error) {
      console.error('Error al obtener tareas próximas:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Obtener tareas vencidas
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async getOverdueTasks(req, res) {
    try {
      const userId = req.user.id;

      const tasks = await this.taskService.getOverdueTasks(userId);

      res.status(200).json({
        success: true,
        message: 'Tareas vencidas obtenidas exitosamente',
        data: tasks
      });
    } catch (error) {
      console.error('Error al obtener tareas vencidas:', error);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Completar tarea
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async completeTask(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.user.id;

      const task = await this.taskService.completeTask(taskId, userId);

      res.status(200).json({
        success: true,
        message: 'Tarea completada exitosamente',
        data: task
      });
    } catch (error) {
      console.error('Error al completar tarea:', error);
      const statusCode = error.message.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message
      });
    }
  }

  /**
   * Cambiar prioridad de tarea
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   */
  async changeTaskPriority(req, res) {
    try {
      const { taskId } = req.params;
      const { priority } = req.body;
      const userId = req.user.id;

      if (!priority) {
        return res.status(400).json({
          success: false,
          message: 'La prioridad es requerida'
        });
      }

      const task = await this.taskService.changeTaskPriority(taskId, userId, priority);

      res.status(200).json({
        success: true,
        message: 'Prioridad actualizada exitosamente',
        data: task
      });
    } catch (error) {
      console.error('Error al cambiar prioridad:', error);
      const statusCode = error.message.includes('no encontrada') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = TaskController;
