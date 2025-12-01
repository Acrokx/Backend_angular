// Optimización: Compression middleware
const compression = require('compression');
// WebSockets con Socket.io
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();
const express = require('express');
const sequelize = require('./config/database');
const {
  helmetConfig,
  corsConfig,
  createRateLimit,
  validateInput,
  securityHeaders
} = require('./middleware/security');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// Configuración de Socket.io
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

// Seguridad: Headers de seguridad con Helmet
app.use(helmetConfig);

// CORS: Configuración de orígenes permitidos
app.use(corsConfig);

// Rate Limiting: Límite general de peticiones
app.use('/api', createRateLimit());

// Compresión: Optimizar respuestas
app.use(compression());

// Validación de entrada: Sanitizar datos
app.use(validateInput);

// Headers de seguridad adicionales
app.use(securityHeaders);

// Middleware para agregar socket.io a las requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware de logging
const { requestLogger } = require('./utils/logger');
app.use(requestLogger);

// Middleware para parsear JSON con límites de seguridad
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Conectar a base de datos
sequelize.authenticate().then(() => {
  console.log('Base de datos conectada');
}).catch(err => {
  console.error('Error al conectar base de datos:', err);
});

// Rutas de health check
const healthRoutes = require('./routes/health.routes');
app.use('/api', healthRoutes);

// Rutas de autenticación
const authRoutes = require('./routes/auth.routes');
app.use('/api/auth', authRoutes);

// Rutas de productos
const productRoutes = require('./routes/product.routes');
app.use('/api/products', productRoutes);

// Ruta de ejemplo
app.get('/', (req, res) => {
  res.json({ message: '¡Hola mundo desde Express!' });
});

// Manejo de conexiones WebSocket
const { logWebSocketEvent } = require('./utils/logger');

io.on('connection', (socket) => {
  logWebSocketEvent('user-connected', { socketId: socket.id });

  // Unirse a sala específica (ej: por usuario)
  socket.on('join-room', (userId) => {
    socket.join(`user-${userId}`);
    logWebSocketEvent('join-room', { userId, socketId: socket.id });
  });

  // Manejar mensajes de chat
  socket.on('send-message', (data) => {
    logWebSocketEvent('send-message', data);
    // Enviar a todos en la sala
    socket.to(data.roomId).emit('new-message', {
      message: data.message,
      user: data.user,
      timestamp: new Date()
    });
  });

  // Notificaciones de productos
  socket.on('product-updated', (productData) => {
    logWebSocketEvent('product-updated', productData);
    // Broadcast a todos los clientes
    socket.broadcast.emit('product-change', productData);
  });

  socket.on('disconnect', () => {
    logWebSocketEvent('user-disconnected', { socketId: socket.id });
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
  console.log(`WebSocket server listo en puerto ${PORT}`);
});