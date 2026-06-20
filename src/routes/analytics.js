// Analytics routes — public endpoints for event analytics data (sales, occupancy, etc.).
const { Router } = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const analyticsController = require('../controllers/analyticsController');

const router = Router();

// GET / — get analytics summary across all events
router.get('/', analyticsController.getAllAnalytics);

// GET /:id — get analytics for a single event by its ID
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid event ID.'), validate],
  analyticsController.getEventAnalytics
);

module.exports = router;
