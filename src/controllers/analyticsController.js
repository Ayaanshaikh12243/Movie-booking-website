// Provides analytics endpoints for individual events and across all events.
// Uses analyticsService to compute statistics from the database.
const analyticsService = require('../services/analyticsService');
const { success } = require('../utils/response');

// Returns analytics (bookings, revenue, occupancy) for a single event by its ID.
const getEventAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getEventAnalytics(req.params.id);
    success(res, data, 'Event analytics retrieved.');
  } catch (err) {
    next(err);
  }
};

// Returns aggregated analytics across all events.
const getAllAnalytics = async (req, res, next) => {
  try {
    const data = await analyticsService.getAllEventsAnalytics();
    success(res, data, 'All events analytics retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getEventAnalytics, getAllAnalytics };
