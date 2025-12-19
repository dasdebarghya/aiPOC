// backend/src/middleware/auth.js
// DEV-ONLY bypass guard. Do NOT enable in production.

const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');

const DEV_AUTH_ENABLED = process.env.DEV_AUTH === 'true' && process.env.NODE_ENV !== 'production';

function getDevUser() {
  return {
    userId: '000000000000000000000000',
    role: 'admin',
    name: 'Dev Admin',
    email: 'dev.admin@example.com'
  };
}

module.exports = async (req, res, next) => {
  // Development bypass
  if (DEV_AUTH_ENABLED) {
    req.user = getDevUser();
    req.authenticatedBy = 'dev-bypass';
    return next();
  }

  // Production / normal JWT flow
  const auth = req.headers['authorization'];
  if (!auth) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const parts = auth.split(' ');
  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Invalid auth header' });
  }

  const token = parts[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    console.error('auth middleware: token verify error', err && err.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
};
