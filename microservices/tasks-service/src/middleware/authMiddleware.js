const jwt = require('jsonwebtoken');

// Clave JWT fija - debe ser la misma en ambos servicios
const JWT_SECRET = 'clave-segura-para-realizar-prueba-de-conocimiento-arquitecto-de-software-2025';

console.log('🔐 AuthMiddleware cargado con JWT_SECRET:', JWT_SECRET);

/**
 * Middleware de autenticación para el servicio de tareas
 */
const authenticate = async (req, res, next) => {
  try {
    console.log('🔍 Verificando autenticación...');
    
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No hay token de autorización');
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      console.log('❌ Token vacío');
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    console.log('🔑 Verificando token con JWT_SECRET:', JWT_SECRET);
    
    // Verificar token
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('✅ Token válido, usuario:', decoded.userId);
    
    const user = {
      id: decoded.userId,
      name: 'Usuario',
      email: 'usuario@ejemplo.com',
      role: 'user'
    };
    
    req.user = user;
    next();
  } catch (error) {
    console.error('❌ Error en autenticación:', error.message);
    res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { authenticate };