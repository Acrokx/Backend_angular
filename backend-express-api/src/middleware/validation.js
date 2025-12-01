const validateProduct = (req, res, next) => {
  const { name, price } = req.body;
  const errors = [];
  if (!name || name.trim().length < 2) {
    errors.push('El nombre debe tener al menos 2 caracteres');
  }
  if (!price || price <= 0) {
    errors.push('El precio debe ser mayor a 0');
  }
  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Errores de validación',
      errors
    });
  }
  next();
};
module.exports = { validateProduct };