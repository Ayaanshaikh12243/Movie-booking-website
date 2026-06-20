require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { startExpiryCron } = require('./jobs/cron');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  startExpiryCron();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
