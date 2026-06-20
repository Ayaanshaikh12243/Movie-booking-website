// Manages the event waitlist. Users can join to be notified when seats become available.
const Waitlist = require('../models/Waitlist');
const AppError = require('../utils/AppError');

// Adds a user to the waitlist for an event. Throws if already on the list.
const joinWaitlist = async ({ email, eventId }) => {
  const existing = await Waitlist.findOne({ email, eventId });
  if (existing) {
    throw new AppError('You are already on the waitlist for this event.', 409);
  }
  return Waitlist.create({ email, eventId });
};

// Returns the number of people currently on the waitlist for a given event.
const getWaitlistCount = async (eventId) => {
  return Waitlist.countDocuments({ eventId });
};

module.exports = { joinWaitlist, getWaitlistCount };
