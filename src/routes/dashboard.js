// Dashboard route — authenticated endpoint that returns a user's upcoming events and booking summary.
const { Router } = require('express');
const authenticate = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

const router = Router();
// Dashboard requires a valid JWT
router.use(authenticate);
// GET / — fetch dashboard data for the logged-in user
router.get('/', dashboardController.getDashboard);

module.exports = router;
