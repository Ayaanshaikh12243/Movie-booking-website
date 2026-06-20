// Booking history routes — authenticated endpoints to view past bookings and download receipts.
const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const bookingHistoryController = require('../controllers/bookingHistoryController');
const receiptController = require('../controllers/receiptController');

const router = Router();
// All booking history routes require a valid JWT
router.use(authenticate);

// GET / — list all bookings for the authenticated user
router.get('/', bookingHistoryController.getHistory);

// GET /:id — get full details of a single booking
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid booking ID.'), validate],
  bookingHistoryController.getDetail
);

// GET /:id/receipt — download a PDF receipt for a completed booking
router.get(
  '/:id/receipt',
  [param('id').isMongoId().withMessage('Invalid booking ID.'), validate],
  receiptController.downloadReceipt
);

module.exports = router;
