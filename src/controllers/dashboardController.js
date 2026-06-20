const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard(req.user._id);
    success(res, data, 'Dashboard data retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
