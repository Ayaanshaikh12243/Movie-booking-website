const reservationService = require('../services/reservationService');
const activityService = require('../services/activityService');
const Event = require('../models/Event');
const { success } = require('../utils/response');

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
