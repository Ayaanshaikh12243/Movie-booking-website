// Main Express app setup — configures middleware, mounts all route groups, and exports the app for server.js.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const requestLogger = require('./middleware/requestLogger');
const { apiLimiter } = require('./middleware/rateLimiter');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const reservationRoutes = require('./routes/reservations');
const bookingRoutes = require('./routes/bookings');
const dashboardRoutes = require('./routes/dashboard');
const bookingsHistoryRoutes = require('./routes/bookingsHistory');
const analyticsRoutes = require('./routes/analytics');
const waitlistRoutes = require('./routes/waitlist');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security headers via Helmet
app.use(helmet());
// Enable CORS for cross-origin requests
app.use(cors());
// Parse incoming JSON request bodies
app.use(express.json());
// Log every incoming request (method, URL, response time)
app.use(requestLogger);
// Apply rate limiting to all /api routes
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'OK', data: { status: 'ok', timestamp: new Date().toISOString() } });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/reserve', reservationRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/bookings/history', bookingsHistoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/waitlist', waitlistRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use(errorHandler);

module.exports = app;
