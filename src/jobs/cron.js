// Cron job — runs every minute to find and release expired seat reservations, making seats available again.
const cron = require('node-cron');
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');

// Start the cron job that cleans up expired reservations
const startExpiryCron = () => {
  // Run every minute (* * * * *)
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    try {
      // Find all reservations that have passed their expiry time
      const expired = await Reservation.find({ expiresAt: { $lte: now } }).lean();

      if (expired.length === 0) return;

      // Use a transaction to atomically free seats and delete expired reservations
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        for (const res of expired) {
          // Mark reserved seats back to available
          await Seat.updateMany(
            { eventId: res.eventId, seatNumber: { $in: res.seatNumbers }, status: 'reserved' },
            { status: 'available' },
            { session }
          );
          // Remove the expired reservation document
          await Reservation.findByIdAndDelete(res._id).session(session);
        }

        await session.commitTransaction();
        console.log(`[Cron] Released ${expired.length} expired reservation(s).`);
      } catch (err) {
        await session.abortTransaction();
        console.error('[Cron] Transaction failed:', err.message);
      } finally {
        session.endSession();
      }
    } catch (err) {
      console.error('[Cron] Error finding expired reservations:', err.message);
    }
  });

  console.log('[Cron] Expiry cleanup job started (runs every minute).');
};

module.exports = { startExpiryCron };
