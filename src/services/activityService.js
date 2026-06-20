const Activity = require('../models/Activity');

const logActivity = async ({ userId, type, eventId, eventName, seatNumbers, metadata = {} }) => {
  return Activity.create({ userId, type, eventId, eventName, seatNumbers, metadata });
};

const getActivities = async (userId, limit = 20) => {
  return Activity.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

module.exports = { logActivity, getActivities };
