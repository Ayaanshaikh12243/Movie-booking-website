// Event routes — public endpoints for browsing events and viewing seat availability.
const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const eventController = require('../controllers/eventController');

const router = Router();

// GET / — fetch all events with optional search/filter
router.get('/', eventController.getAllEvents);

// GET /:id — fetch a single event by its ID
router.get(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid event ID.'),
    validate,
  ],
  eventController.getEventById
);

// GET /:id/seats — get all seats (with status) for a specific event
router.get(
  '/:id/seats',
  [
    param('id').isMongoId().withMessage('Invalid event ID.'),
    validate,
  ],
  eventController.getEventSeats
);

module.exports = router;
