// File: rateLimiter.js — Limits how many requests a client can make in a time window.
// Protects the API from abuse and brute-force attacks.

const rateLimit = require('express-rate-limit');

// Strict limiter for login/register routes — 20 requests per 15 minutes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many attempts. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// General limiter for all other API routes — 100 requests per 15 minutes.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, apiLimiter };
