const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = req.cookies.token || header.replace('Bearer ', '');
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'local-development-secret');
    next();
  } catch {
    res.status(401).json({ error: 'Authentication required' });
  }
}

module.exports = auth;
