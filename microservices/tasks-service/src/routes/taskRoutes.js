const express = require('express');
const TaskController = require('../controllers/TaskController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();
const taskController = new TaskController();

/**
 * Rutas de gestión de tareas
 * Todas las rutas requieren autenticación
 * 
 * POST /api/tasks - Crear nueva tarea
 * GET /api/tasks - Obtener tareas del usuario (con filtros)
 * GET /api/tasks/stats - Obtener estadísticas de tareas
 * GET /api/tasks/upcoming - Obtener tareas próximas a vencer
 * GET /api/tasks/overdue - Obtener tareas vencidas
 * GET /api/tasks/:taskId - Obtener tarea por ID
 * PUT /api/tasks/:taskId - Actualizar tarea
 * DELETE /api/tasks/:taskId - Eliminar tarea
 * PATCH /api/tasks/:taskId/complete - Marcar tarea como completada
 * PATCH /api/tasks/:taskId/priority - Cambiar prioridad de tarea
 */

// Aplicar middleware de autenticación a todas las rutas
router.use(authenticate);

// Rutas de colección
router.post('/', taskController.createTask.bind(taskController));
router.get('/', taskController.getUserTasks.bind(taskController));
router.get('/stats', taskController.getTaskStats.bind(taskController));
router.get('/upcoming', taskController.getUpcomingTasks.bind(taskController));
router.get('/overdue', taskController.getOverdueTasks.bind(taskController));

// Rutas de recurso individual
router.get('/:taskId', taskController.getTaskById.bind(taskController));
router.put('/:taskId', taskController.updateTask.bind(taskController));
router.delete('/:taskId', taskController.deleteTask.bind(taskController));

// Rutas de acciones específicas
router.patch('/:taskId/complete', taskController.completeTask.bind(taskController));
router.patch('/:taskId/priority', taskController.changeTaskPriority.bind(taskController));

module.exports = router;
