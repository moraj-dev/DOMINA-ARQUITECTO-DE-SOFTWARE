const Joi = require('joi');

/**
 * Esquema de validación para creación de tarea
 */
const taskCreationSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .max(100)
    .required()
    .messages({
      'string.empty': 'El título es requerido',
      'string.min': 'El título debe tener al menos 1 carácter',
      'string.max': 'El título no puede exceder 100 caracteres',
      'any.required': 'El título es requerido'
    }),
  
  description: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'La descripción no puede exceder 500 caracteres'
    }),
  
  status: Joi.string()
    .valid('pending', 'in_progress', 'completed', 'cancelled')
    .optional()
    .messages({
      'any.only': 'El estado debe ser: pending, in_progress, completed o cancelled'
    }),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .optional()
    .messages({
      'any.only': 'La prioridad debe ser: low, medium, high o urgent'
    }),
  
  dueDate: Joi.date()
    .min('now')
    .optional()
    .messages({
      'date.min': 'La fecha de vencimiento debe ser futura'
    }),
  
  tags: Joi.array()
    .items(
      Joi.string()
        .max(20)
        .messages({
          'string.max': 'Cada tag no puede exceder 20 caracteres'
        })
    )
    .max(10)
    .optional()
    .messages({
      'array.max': 'No se pueden tener más de 10 tags'
    })
});

/**
 * Esquema de validación para actualización de tarea
 */
const taskUpdateSchema = Joi.object({
  title: Joi.string()
    .min(1)
    .max(100)
    .optional()
    .messages({
      'string.min': 'El título debe tener al menos 1 carácter',
      'string.max': 'El título no puede exceder 100 caracteres'
    }),
  
  description: Joi.string()
    .max(500)
    .allow('')
    .optional()
    .messages({
      'string.max': 'La descripción no puede exceder 500 caracteres'
    }),
  
  status: Joi.string()
    .valid('pending', 'in_progress', 'completed', 'cancelled')
    .optional()
    .messages({
      'any.only': 'El estado debe ser: pending, in_progress, completed o cancelled'
    }),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .optional()
    .messages({
      'any.only': 'La prioridad debe ser: low, medium, high o urgent'
    }),
  
  dueDate: Joi.date()
    .min('now')
    .allow(null)
    .optional()
    .messages({
      'date.min': 'La fecha de vencimiento debe ser futura'
    }),
  
  tags: Joi.array()
    .items(
      Joi.string()
        .max(20)
        .messages({
          'string.max': 'Cada tag no puede exceder 20 caracteres'
        })
    )
    .max(10)
    .optional()
    .messages({
      'array.max': 'No se pueden tener más de 10 tags'
    })
});

/**
 * Esquema de validación para filtros de búsqueda
 */
const taskFiltersSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.base': 'La página debe ser un número',
      'number.integer': 'La página debe ser un número entero',
      'number.min': 'La página debe ser mayor a 0'
    }),
  
  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .messages({
      'number.base': 'El límite debe ser un número',
      'number.integer': 'El límite debe ser un número entero',
      'number.min': 'El límite debe ser mayor a 0',
      'number.max': 'El límite no puede exceder 100'
    }),
  
  status: Joi.string()
    .valid('pending', 'in_progress', 'completed', 'cancelled')
    .optional()
    .messages({
      'any.only': 'El estado debe ser: pending, in_progress, completed o cancelled'
    }),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high', 'urgent')
    .optional()
    .messages({
      'any.only': 'La prioridad debe ser: low, medium, high o urgent'
    }),
  
  search: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'El término de búsqueda no puede exceder 100 caracteres'
    }),
  
  tags: Joi.string()
    .optional()
    .messages({
      'string.base': 'Los tags deben ser una cadena separada por comas'
    }),
  
  dueDateFrom: Joi.date()
    .optional()
    .messages({
      'date.base': 'La fecha de inicio debe ser válida'
    }),
  
  dueDateTo: Joi.date()
    .min(Joi.ref('dueDateFrom'))
    .optional()
    .messages({
      'date.base': 'La fecha de fin debe ser válida',
      'date.min': 'La fecha de fin debe ser posterior a la fecha de inicio'
    }),
  
  sortBy: Joi.string()
    .valid('title', 'status', 'priority', 'dueDate', 'createdAt', 'updatedAt')
    .optional()
    .messages({
      'any.only': 'El campo de ordenamiento debe ser: title, status, priority, dueDate, createdAt o updatedAt'
    }),
  
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .messages({
      'any.only': 'El orden debe ser: asc o desc'
    })
});

/**
 * Validar datos de creación de tarea
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateTaskCreation(data) {
  return taskCreationSchema.validate(data, { abortEarly: false });
}

/**
 * Validar datos de actualización de tarea
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateTaskUpdate(data) {
  return taskUpdateSchema.validate(data, { abortEarly: false });
}

/**
 * Validar filtros de búsqueda
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateTaskFilters(data) {
  return taskFiltersSchema.validate(data, { abortEarly: false });
}

module.exports = {
  validateTaskCreation,
  validateTaskUpdate,
  validateTaskFilters
};
