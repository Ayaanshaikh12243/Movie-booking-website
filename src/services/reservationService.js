// Manages temporary seat reservations. Reserves seats for a user for a limited time before they expire.
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const AppError = require('../utils/AppError');

const RESERVATION_TTL_MS =
  (parseInt(process.env.RESERVATION_TTL_MINUTES, 10) || 10) * 60 * 1000;

// Reserves selected seats for a user within a transaction. Throws if seats are already taken.
const reserveSeats = async ({ userId, eventId, seatNumbers }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const seats = await Seat.find({ eventId, seatNumber: { $in: seatNumbers } })
      .session(session);

    if (seats.length !== seatNumbers.length) {
      throw new AppError('One or more seats do not exist.', 400);
    }

    const unavailable = seats.filter(
      (s) => s.status === 'reserved' || s.status === 'booked'
    );
    if (unavailable.length > 0) {
      const numbers = unavailable.map((s) => s.seatNumber).join(', ');
      throw new AppError(`Seats already taken: ${numbers}`, 409);
    }

    await Seat.updateMany(
      { eventId, seatNumber: { $in: seatNumbers } },
      { status: 'reserved' },
      { session }
    );

    const expiresAt = new Date(Date.now() + RESERVATION_TTL_MS);

    const [reservation] = await Reservation.create(
      [{ userId, eventId, seatNumbers, expiresAt }],
      { session }
    );

    await session.commitTransaction();

    return reservation;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

module.exports = { reserveSeats };
