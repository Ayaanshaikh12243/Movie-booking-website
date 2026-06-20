// Booking routes — authenticated endpoint to confirm a reservation and create a permanent booking.
const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

const router = Router();

// All booking routes require a valid JWT
router.use(authenticate);

// POST / — confirm a reservation by its ID, finalising the seat hold into a booking
router.post(
  '/',
  [
    body('reservationId').isMongoId().withMessage('Invalid reservation ID.'),
    validate,
  ],
  bookingController.confirmBooking
);

module.exports = router;
