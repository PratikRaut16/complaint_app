const passport = require('passport');

const optionalAuth = (req, res, next) => {
    if (req.headers.authorization) {
      passport.authenticate('jwt', { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (user) req.user = user;
        return next();
      })(req, res, next);
    } else {
      next();
    }
  };

  module.exports = optionalAuth