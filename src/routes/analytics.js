const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const analyticsController = require('../controllers/analyticsController');

const router = Router();

router.get('/', analyticsController.getAllAnalytics);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid event ID.'), validate],
  analyticsController.getEventAnalytics
);

module.exports = router;
