// Retrieves seat data for a given event. Used to display the seating layout.
const Seat = require('../models/Seat');

// Returns all seats for a specific event, sorted by seat number.
const getSeatsByEvent = async (eventId) => {
  return Seat.find({ eventId }).sort({ seatNumber: 1 });
};

module.exports = { getSeatsByEvent };
