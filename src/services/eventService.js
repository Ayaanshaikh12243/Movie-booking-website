// Fetches events from the database. Supports search by name/venue and filtering by upcoming/past.
const Event = require('../models/Event');

// Returns all events, optionally filtered by search term (name/venue) or date filter (upcoming/past).
const getAllEvents = async ({ search, filter } = {}) => {
  const query = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [
      { name: regex },
      { venue: regex },
    ];
  }

  if (filter === 'upcoming') {
    query.dateTime = { $gte: new Date() };
  } else if (filter === 'past') {
    query.dateTime = { $lt: new Date() };
  }

  return Event.find(query).sort({ dateTime: 1 });
};

// Finds a single event by its ID. Throws 404 if not found.
const getEventById = async (id) => {
  const event = await Event.findById(id);
  if (!event) {
    const AppError = require('../utils/AppError');
    throw new AppError('Event not found.', 404);
  }
  return event;
};

module.exports = { getAllEvents, getEventById };
