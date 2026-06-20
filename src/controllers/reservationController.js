// Handles temporary seat reservations. Reserves seats and logs the activity
// before sending back reservation details with an expiration time.
const reservationService = require('../services/reservationService');
const activityService = require('../services/activityService');
const Event = require('../models/Event');
const { success } = require('../utils/response');

// Reserves a set of seats for an event for the logged-in user.
const reserveSeats = async (req, res, next) => {
  try {
    const { eventId, seatNumbers } = req.body;
    const userId = req.user._id;
    const reservation = await reservationService.reserveSeats({ userId, eventId, seatNumbers });

    const event = await Event.findById(eventId).lean();

    await activityService.logActivity({
      userId,
      type: 'reservation',
      eventId,
      eventName: event?.name || 'Unknown Event',
      seatNumbers,
      metadata: { expiresAt: reservation.expiresAt },
    });

    success(res, reservation, 'Seats reserved successfully.', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = { reserveSeats };
