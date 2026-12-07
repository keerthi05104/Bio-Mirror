const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/env');
const { getDb } = require('../database/db');

/**
 * Protects private routes by validating the JWT token sent in the Authorization header
 * (or cookie) and attaching the authenticated user to req.user.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  let token = null;

  if (authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').reduce((acc, item) => {
      const [key, ...rest] = item.trim().split('=');
      if (key) acc[key] = decodeURIComponent(rest.join('='));
      return acc;
    }, {});
    token = cookies.bodyverse_token || null;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in to continue.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = db
      .prepare('SELECT id, name, email, age, gender, height, weight, activity_level, food_habits, onboarding_completed, is_demo, created_at FROM users WHERE id = ?')
      .get(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found. Please log in again.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token. Please log in again.',
    });
  }
}

module.exports = { authenticateToken };
