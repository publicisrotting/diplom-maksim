const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // Support both custom 'token' header and standard 'Authorization: Bearer ...'
  const bearer = req.headers.authorization || req.headers.token;
  if (!bearer) {
    return res.status(401).json({ message: 'Ви не авторизовані!' });
  }
  const parts = bearer.split(' ');
  const token = parts.length === 2 ? parts[1] : parts[0];

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Токен недійсний!' });
    // Normalize payload: support both { id } and { userId }
    req.user = {
      ...user,
      id: user.id || user.userId
    };
    next();
  });
};

const verifyTokenAndAuthorization = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.id === req.params.id || req.user.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: 'Вам не дозволено це робити!' });
    }
  });
};

module.exports = {
  verifyToken,
  verifyTokenAndAuthorization,
};
