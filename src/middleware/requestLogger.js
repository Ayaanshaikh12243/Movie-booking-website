// File: requestLogger.js — Logs every HTTP request to the console.
// Uses the 'morgan' library with 'combined' format in production, 'dev' format otherwise.

const morgan = require('morgan');

const requestLogger = morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev');

module.exports = requestLogger;
