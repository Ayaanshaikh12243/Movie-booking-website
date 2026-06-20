// Reservation routes — authenticated endpoints to temporarily reserve seats for an event.
const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const reservationController = require('../controllers/reservationController');

const router = Router();

// All reservation routes require a valid JWT
router.use(authenticate);

// POST / — reserve one or more seats for an event (held temporarily until confirmed or expired)
router.post(
  '/',
  [
    body('eventId').isMongoId().withMessage('Invalid event ID.'),
    body('seatNumbers').isArray({ min: 1 }).withMessage('At least one seat is required.'),
    body('seatNumbers.*').isInt({ min: 1 }).withMessage('Seat numbers must be positive integers.'),
    validate,
  ],
  reservationController.reserveSeats
);

module.exports = router;
