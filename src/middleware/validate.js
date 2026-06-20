// File: validate.js — Checks incoming request data against express-validator rules.
// If validation fails, sends back a 400 response with all error messages.

const { validationResult } = require('express-validator');

// Runs the validation rules, collects any errors, and stops the request if there are any.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return res.status(400).json({ error: messages.join(', ') });
  }
  next();
};

module.exports = validate;
