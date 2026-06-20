const Seat = require('../models/Seat');

const getSeatsByEvent = async (eventId) => {
  return Seat.find({ eventId }).sort({ seatNumber: 1 });
};

module.exports = { getSeatsByEvent };
