// Handles requests for listing events, getting event details, and fetching seat maps.
// Delegates data retrieval to eventService and seatService.
const eventService = require('../services/eventService');
const seatService = require('../services/seatService');
const { success } = require('../utils/response');

// Returns a list of all events, optionally filtered by search query or filter params.
const getAllEvents = async (req, res, next) => {
  try {
    const { search, filter } = req.query;
    const events = await eventService.getAllEvents({ search, filter });
    success(res, events, 'Events retrieved.');
  } catch (err) {
    next(err);
  }
};

// Returns details for a single event by its ID.
const getEventById = async (req, res, next) => {
  try {
    const event = await eventService.getEventById(req.params.id);
    success(res, event, 'Event retrieved.');
  } catch (err) {
    next(err);
  }
};

// Returns the seat layout and availability for a given event.
const getEventSeats = async (req, res, next) => {
  try {
    const seats = await seatService.getSeatsByEvent(req.params.id);
    success(res, seats, 'Seats retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllEvents, getEventById, getEventSeats };
