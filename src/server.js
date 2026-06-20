// Server entry point — connects to MongoDB, starts the cron job, and begins listening on the configured port.
require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { startExpiryCron } = require('./jobs/cron');

const PORT = process.env.PORT || 3000;

// Connect to database, start cron, then start the HTTP server
connectDB().then(() => {
  startExpiryCron();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
