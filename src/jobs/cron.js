const cron = require('node-cron');
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');

const startExpiryCron = () => {
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    try {
      const expired = await Reservation.find({ expiresAt: { $lte: now } }).lean();

      if (expired.length === 0) return;

      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        for (const res of expired) {
          await Seat.updateMany(
            { eventId: res.eventId, seatNumber: { $in: res.seatNumbers }, status: 'reserved' },
            { status: 'available' },
            { session }
          );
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
