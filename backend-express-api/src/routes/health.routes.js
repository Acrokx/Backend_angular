const express = require('express');
const router = express.Router();
const sequelize = require('../config/database');
const { logger } = require('../utils/logger');

// Health check endpoint
router.get('/health', async (req, res) => {
  const checks = {
    database: 'ok',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  };

  // Verificar conexión a base de datos
  try {
    await sequelize.authenticate();
    checks.database = 'ok';
  } catch (error) {
    checks.database = `error: ${error.message}`;
    logger.error('Database health check failed', { error: error.message });
  }

  // Verificar memoria
  const memUsage = process.memoryUsage();
  checks.memoryUsage = {
    rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    external: `${Math.round(memUsage.external / 1024 / 1024)}MB`
  };

  // Determinar estado general
  const allOk = checks.database === 'ok';
  const statusCode = allOk ? 200 : 503;

  const response = {
    status: allOk ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    checks,
    uptime: `${Math.round(checks.uptime)}s`
  };

  logger.info('Health check performed', {
    status: response.status,
    database: checks.database,
    uptime: response.uptime
  });

  res.status(statusCode).json(response);
});

// Métricas detalladas
router.get('/metrics', (req, res) => {
  const metrics = {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    platform: process.platform,
    nodeVersion: process.version,
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  };

  res.json(metrics);
});

module.exports = router;