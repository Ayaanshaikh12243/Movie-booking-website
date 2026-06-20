// This file defines the Event schema and model for MongoDB.
// It stores event details like name, date, venue, and total seat count.

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
    maxlength: 200,
  },
  dateTime: {
    type: Date,
    required: [true, 'Event date and time is required'],
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true,
    maxlength: 300,
  },
  totalSeats: {
    type: Number,
    required: true,
    min: 1,
  },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
