const bookingHistoryService = require('../services/bookingHistoryService');
const { success } = require('../utils/response');

const getHistory = async (req, res, next) => {
  try {
    const history = await bookingHistoryService.getBookingHistory(req.user._id);
    success(res, history, 'Booking history retrieved.');
  } catch (err) {
    next(err);
  }
};

const getDetail = async (req, res, next) => {
  try {
    const detail = await bookingHistoryService.getBookingDetail(req.user._id, req.params.id);
    success(res, detail, 'Booking detail retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getHistory, getDetail };
