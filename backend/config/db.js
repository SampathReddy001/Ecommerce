const mongoose = require('mongoose');

/**
 * Connect to MongoDB
 * - Uses the URI from environment variables
 * - Mongoose 8+ handles connection pooling automatically
 * - The function is called once at server startup
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = connectDB;
