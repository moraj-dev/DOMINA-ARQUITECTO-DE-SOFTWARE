const express = require('express');
const AuthController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const authController = new AuthController();

/**
 * Rutas de autenticación
 * 
 * POST /api/auth/register - Registrar nuevo usuario
 * POST /api/auth/login - Autenticar usuario
 * GET /api/auth/profile - Obtener perfil del usuario autenticado
 * PUT /api/auth/profile - Actualizar perfil del usuario autenticado
 * POST /api/auth/verify - Verificar token JWT
 * POST /api/auth/logout - Cerrar sesión
 */

// Rutas públicas
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/verify', authController.verifyToken.bind(authController));

// Rutas protegidas (requieren autenticación)
router.get('/profile', 
  authMiddleware.authenticate, 
  authController.getProfile.bind(authController)
);

router.put('/profile', 
  authMiddleware.authenticate, 
  authController.updateProfile.bind(authController)
);

router.post('/logout', 
  authMiddleware.authenticate, 
  authController.logout.bind(authController)
);

module.exports = router;
