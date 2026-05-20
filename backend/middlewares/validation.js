export const validateRequest = (schema) => {
  return (req, res, next) => {
    try {
      const { error, value } = schema.validate(req.body);
      if (error) {
        return res.status(400).json({
          message: 'Validación fallida',
          errors: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
        });
      }
      req.body = value;
      next();
    } catch (err) {
      next(err);
    }
  };
};
