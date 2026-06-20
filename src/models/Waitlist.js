// This file defines the Waitlist schema and model for MongoDB.
// It stores emails of users waiting for seats on sold-out events.

const mongoose = require('mongoose');

const waitlistSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
}, { timestamps: true });

waitlistSchema.index({ eventId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model('Waitlist', waitlistSchema);
