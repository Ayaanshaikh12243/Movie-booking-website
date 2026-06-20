const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

const router = Router();

router.use(authenticate);

router.post(
  '/',
  [
    body('reservationId').isMongoId().withMessage('Invalid reservation ID.'),
    validate,
  ],
  bookingController.confirmBooking
);

module.exports = router;
