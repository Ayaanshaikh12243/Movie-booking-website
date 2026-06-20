const analyticsService = require('../services/analyticsService');
const { success } = require('../utils/response');

const getEventAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getEventAnalytics(req.params.id);
    success(res, data, 'Event analytics retrieved.');
  } catch (err) {
    next(err);
  }
};

const getAllAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getAllEventsAnalytics();
    success(res, data, 'All events analytics retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getEventAnalytics, getAllAnalytics };
