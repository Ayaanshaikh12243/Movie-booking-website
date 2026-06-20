// Converts a temporary reservation into a confirmed booking. Marks seats as permanently booked.
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const AppError = require('../utils/AppError');

// Confirms a reservation by marking its seats as "booked" and deleting the reservation record.
const confirmBooking = async ({ userId, reservationId }) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const reservation = await Reservation.findById(reservationId).session(session);

    if (!reservation) {
      throw new AppError('Reservation not found.', 404);
    }

    if (reservation.userId.toString() !== userId.toString()) {
      throw new AppError('This reservation does not belong to you.', 403);
    }

    if (new Date() > reservation.expiresAt) {
      await Seat.updateMany(
        { eventId: reservation.eventId, seatNumber: { $in: reservation.seatNumbers } },
        { status: 'available' },
        { session }
      );
      await Reservation.findByIdAndDelete(reservationId).session(session);
      await session.commitTransaction();
      throw new AppError('Reservation has expired. Please reserve again.', 410);
    }

    const seats = await Seat.find({
      eventId: reservation.eventId,
      seatNumber: { $in: reservation.seatNumbers },
    }).session(session);

    const alreadyBooked = seats.filter((s) => s.status === 'booked');
    if (alreadyBooked.length > 0) {
      throw new AppError('Some seats were already booked by another user.', 409);
    }

    await Seat.updateMany(
      { eventId: reservation.eventId, seatNumber: { $in: reservation.seatNumbers } },
      { status: 'booked' },
      { session }
    );

    await Reservation.findByIdAndDelete(reservationId).session(session);

    await session.commitTransaction();

    return { message: 'Booking confirmed successfully.', seatNumbers: reservation.seatNumbers };
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

module.exports = { confirmBooking };
