// Serves aggregated dashboard data for the logged-in user (bookings, upcoming events, etc.).
const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

// Returns the dashboard data (stats, upcoming events, recent bookings) for the user.
const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(req.user._id);
    success(res, data, 'Dashboard data retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
