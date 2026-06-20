// Waitlist routes — public endpoint for users to join a waitlist when an event is sold out.
const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const waitlistController = require('../controllers/waitlistController');

const router = Router();

// POST / — add an email to the waitlist for a specific event
router.post(
  '/',
  [
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('eventId').isMongoId().withMessage('Invalid event ID.'),
    validate,
  ],
  waitlistController.joinWaitlist
);

module.exports = router;
