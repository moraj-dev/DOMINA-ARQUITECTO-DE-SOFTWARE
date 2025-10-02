const Joi = require('joi');

/**
 * Esquema de validación para registro de usuario
 */
const registrationSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .messages({
      'string.empty': 'El nombre es requerido',
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 50 caracteres',
      'any.required': 'El nombre es requerido'
    }),
  
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.empty': 'El email es requerido',
      'string.email': 'Por favor ingrese un email válido',
      'any.required': 'El email es requerido'
    }),
  
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.empty': 'La contraseña es requerida',
      'string.min': 'La contraseña debe tener al menos 6 caracteres',
      'any.required': 'La contraseña es requerida'
    })
});

/**
 * Esquema de validación para login de usuario
 */
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.empty': 'El email es requerido',
      'string.email': 'Por favor ingrese un email válido',
      'any.required': 'El email es requerido'
    }),
  
  password: Joi.string()
    .required()
    .messages({
      'string.empty': 'La contraseña es requerida',
      'any.required': 'La contraseña es requerida'
    })
});

/**
 * Esquema de validación para actualización de perfil
 */
const updateProfileSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 50 caracteres'
    })
});

/**
 * Validar datos de registro
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateRegistration(data) {
  return registrationSchema.validate(data, { abortEarly: false });
}

/**
 * Validar datos de login
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateLogin(data) {
  return loginSchema.validate(data, { abortEarly: false });
}

/**
 * Validar datos de actualización de perfil
 * @param {Object} data - Datos a validar
 * @returns {Object} Resultado de la validación
 */
function validateUpdateProfile(data) {
  return updateProfileSchema.validate(data, { abortEarly: false });
}

module.exports = {
  validateRegistration,
  validateLogin,
  validateUpdateProfile
};
