const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const bookingHistoryController = require('../controllers/bookingHistoryController');
const receiptController = require('../controllers/receiptController');

const router = Router();
router.use(authenticate);

router.get('/', bookingHistoryController.getHistory);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid booking ID.'), validate],
  bookingHistoryController.getDetail
);

router.get(
  '/:id/receipt',
  [param('id').isMongoId().withMessage('Invalid booking ID.'), validate],
  receiptController.downloadReceipt
);

module.exports = router;
