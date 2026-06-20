// File: auth.js — Checks if the user is logged in by verifying their JWT token.
// If valid, attaches the user data to the request and lets the request through.
// If invalid or missing, returns a 401 error.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Checks the Authorization header for a valid Bearer JWT token.
// Finds the user in the database and attaches it to req.user.
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    next(err);
  }
};

module.exports = authenticate;
