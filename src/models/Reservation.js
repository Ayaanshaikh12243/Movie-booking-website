// This file defines the Reservation schema and model for MongoDB.
// It stores temporary seat holds linked to a user and event, with an expiry time.

const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  seatNumbers: {
    type: [Number],
    required: true,
    validate: {
      validator: (v) => v.length > 0,
      message: 'At least one seat must be selected',
    },
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, { timestamps: true });

reservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Reservation', reservationSchema);
