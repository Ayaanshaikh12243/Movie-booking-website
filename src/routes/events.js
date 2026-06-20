const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const eventController = require('../controllers/eventController');

const router = Router();

router.get('/', eventController.getAllEvents);

router.get(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid event ID.'),
    validate,
  ],
  eventController.getEventById
);

router.get(
  '/:id/seats',
  [
    param('id').isMongoId().withMessage('Invalid event ID.'),
    validate,
  ],
  eventController.getEventSeats
);

module.exports = router;
