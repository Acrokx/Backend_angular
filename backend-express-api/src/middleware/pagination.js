const paginate = (model) => {
  return async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    try {
      const { count, rows } = await model.findAndCountAll({
        limit,
        offset,
        where: req.queryConditions || {},
        order: req.queryOrder || [['created_at', 'DESC']]
      });

      req.paginatedResults = {
        data: rows,
        pagination: {
          current_page: page,
          total_pages: Math.ceil(count / limit),
          total_items: count,
          items_per_page: limit,
          has_next: page < Math.ceil(count / limit),
          has_prev: page > 1
        }
      };
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = paginate;