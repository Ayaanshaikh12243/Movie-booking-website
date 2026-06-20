// Connects to MongoDB using the connection string from environment variables.
// Exports a single async function that establishes and logs the database connection.
const mongoose = require('mongoose');

// Connects to MongoDB using MONGODB_URI from env and logs the host on success.
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
