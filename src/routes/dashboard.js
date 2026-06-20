const { Router } = require('express');
const authenticate = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

const router = Router();
router.use(authenticate);
router.get('/', dashboardController.getDashboard);

module.exports = router;
