const waitlistService = require('../services/waitlistService');
const { success } = require('../utils/response');

const joinWaitlist = async (req, res, next) => {
  try {
    const { email, eventId } = req.body;
    const entry = await waitlistService.joinWaitlist({ email, eventId });
    success(res, entry, 'You have been added to the waitlist.', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = { joinWaitlist };
