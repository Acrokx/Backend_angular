const { Op } = require('sequelize');

const buildQueryConditions = (req, res, next) => {
  const conditions = {};
  const order = [];

  // Búsqueda por texto
  if (req.query.search) {
    conditions[Op.or] = [
      { name: { [Op.like]: `%${req.query.search}%` } },
      { description: { [Op.like]: `%${req.query.search}%` } }
    ];
  }

  // Filtro por categoría
  if (req.query.category_id) {
    conditions.category_id = req.query.category_id;
  }

  // Filtro por rango de precio
  if (req.query.min_price || req.query.max_price) {
    conditions.price = {};
    if (req.query.min_price) {
      conditions.price[Op.gte] = parseFloat(req.query.min_price);
    }
    if (req.query.max_price) {
      conditions.price[Op.lte] = parseFloat(req.query.max_price);
    }
  }

  // Ordenamiento
  const sortBy = req.query.sort_by || 'created_at';
  const sortOrder = req.query.sort_order === 'asc' ? 'ASC' : 'DESC';
  order.push([sortBy, sortOrder]);

  req.queryConditions = conditions;
  req.queryOrder = order;
  next();
};

module.exports = buildQueryConditions;