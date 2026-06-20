// Confirms a previously reserved booking. Computes the total price from seat data
// and logs the activity for the user's history.
const bookingService = require('../services/bookingService');
const activityService = require('../services/activityService');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const { success } = require('../utils/response');

// Finalizes a booking from a reservation ID and returns the booking result with total price.
const confirmBooking = async (req, res, next) => {
  try {
    const { reservationId } = req.body;
    const userId = req.user._id;
    const result = await bookingService.confirmBooking({ userId, reservationId });

    const reservation = await Reservation.findById(reservationId).populate('eventId', 'name').lean();

    if (reservation) {
      const seats = await Seat.find({
        eventId: reservation.eventId,
        seatNumber: { $in: reservation.seatNumbers },
      }).lean();
      const totalPrice = seats.reduce((sum, s) => sum + (s.price || 0), 0);
      result.totalPrice = totalPrice;

      await activityService.logActivity({
        userId,
        type: 'booking',
        eventId: reservation.eventId?._id || reservation.eventId,
        eventName: reservation.eventId?.name || 'Unknown Event',
        seatNumbers: reservation.seatNumbers,
        metadata: { totalPrice },
      });
    }

    success(res, result, 'Booking confirmed successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = { confirmBooking };
