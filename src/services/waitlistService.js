const Waitlist = require('../models/Waitlist');
const AppError = require('../utils/AppError');

const joinWaitlist = async ({ email, eventId }) => {
  const existing = await Waitlist.findOne({ email, eventId });
  if (existing) {
    throw new AppError('You are already on the waitlist for this event.', 409);
  }
  return Waitlist.create({ email, eventId });
};

const getWaitlistCount = async (eventId) => {
  return Waitlist.countDocuments({ eventId });
};

module.exports = { joinWaitlist, getWaitlistCount };
