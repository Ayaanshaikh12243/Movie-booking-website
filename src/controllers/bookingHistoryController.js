// Returns a user's past bookings and detail for a single booking.
// Delegates to bookingHistoryService for database queries.
const bookingHistoryService = require('../services/bookingHistoryService');
const { success } = require('../utils/response');

// Returns the list of all bookings made by the logged-in user.
const getHistory = async (req, res, next) => {
  try {
    const history = await bookingHistoryService.getBookingHistory(req.user._id);
    success(res, history, 'Booking history retrieved.');
  } catch (err) {
    next(err);
  }
};

// Returns detailed information for a single booking by its ID (must belong to the user).
const getDetail = async (req, res, next) => {
  try {
    const detail = await bookingHistoryService.getBookingDetail(req.user._id, req.params.id);
    success(res, detail, 'Booking detail retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getHistory, getDetail };
