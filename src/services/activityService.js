// Logs and retrieves user activities (reservations, bookings, etc.) for the activity feed.
const Activity = require('../models/Activity');

// Creates an activity record for tracking user actions like reservations and bookings.
const logActivity = async ({ userId, type, eventId, eventName, seatNumbers, metadata = {} }) => {
  return Activity.create({ userId, type, eventId, eventName, seatNumbers, metadata });
};

// Returns the most recent activities for a user, up to the specified limit.
const getActivities = async (userId, limit = 20) => {
  return Activity.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

module.exports = { logActivity, getActivities };
