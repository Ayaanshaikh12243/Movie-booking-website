const eventService = require('../services/eventService');
const seatService = require('../services/seatService');
const { success } = require('../utils/response');

const getAllEvents = async (req, res, next) => {
  try {
    const { search, filter } = req.query;
    const events = await eventService.getAllEvents({ search, filter });
    success(res, events, 'Events retrieved.');
  } catch (err) {
    next(err);
  }
};

const getEventById = async (req, res, next) => {
  try {
    const event = await eventService.getEventById(req.params.id);
    success(res, event, 'Event retrieved.');
  } catch (err) {
    next(err);
  }
};

const getEventSeats = async (req, res, next) => {
  try {
    const seats = await seatService.getSeatsByEvent(req.params.id);
    success(res, seats, 'Seats retrieved.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllEvents, getEventById, getEventSeats };
