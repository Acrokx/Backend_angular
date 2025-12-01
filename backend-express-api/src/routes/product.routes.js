const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const logger = require('../middleware/logger');
const { validateProduct } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');
const paginate = require('../middleware/pagination');
const buildQueryConditions = require('../middleware/queryBuilder');
const Product = require('../models/product.model');

// Aplicar middleware a todas las rutas
router.use(logger);

// Middleware específico para rutas protegidas
router.post('/', validateProduct, productController.createProduct);
router.put('/:id', validateProduct, productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

// Rutas públicas con paginación y filtros
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', productController.getProductById);

module.exports = router;