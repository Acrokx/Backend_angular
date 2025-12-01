const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { requestLogger } = require('../utils/logger');
const { authRateLimit } = require('../middleware/security');

router.use(requestLogger);

// Rate limiting estricto para autenticación
router.use(authRateLimit);

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;