const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('Not authorized. User context missing.'));
    }

    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error('Forbidden. Insufficient permissions.'));
    }

    next();
  };
};

module.exports = { authorize };
