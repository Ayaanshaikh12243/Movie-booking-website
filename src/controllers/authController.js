// Handles user registration and login requests. Delegates auth logic to authService
// and sends standardized success or error responses.
const authService = require('../services/authService');
const { success } = require('../utils/response');

// Creates a new user account with name, email, and password.
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const result = await authService.register({ name, email, password });
    success(res, result, 'Registration successful.', 201);
  } catch (err) {
    next(err);
  }
};

// Authenticates a user by email and password, returns a token.
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    success(res, result, 'Login successful.');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };
//