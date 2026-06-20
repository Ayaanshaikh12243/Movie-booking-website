// This file defines the Seat schema and model for MongoDB.
// It stores individual seats linked to an event, with status, category, and price.

const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  seatNumber: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'booked'],
    default: 'available',
  },
  category: {
    type: String,
    enum: ['vip', 'premium', 'regular'],
    default: 'regular',
  },
  price: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

seatSchema.index({ eventId: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ eventId: 1, status: 1 });
seatSchema.index({ eventId: 1, category: 1 });
seatSchema.index({ status: 1, expiresAt: 1 });

module.exports = mongoose.model('Seat', seatSchema);
