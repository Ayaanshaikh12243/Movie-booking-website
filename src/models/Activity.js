// This file defines the Activity schema and model for MongoDB.
// It logs user actions (reservation, booking, cancellation, waitlist) for history.

const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['reservation', 'booking', 'cancellation', 'waitlist'],
    required: true,
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
  },
  eventName: String,
  seatNumbers: [Number],
  metadata: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

activitySchema.index({ userId: 1, createdAt: -1 });
activitySchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Activity', activitySchema);
