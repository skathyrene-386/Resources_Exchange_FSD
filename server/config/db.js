const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/resource_exchange';

    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error(
      '👉 Tip: Make sure local MongoDB is running, or set MONGO_URI in server/.env with your free MongoDB Atlas connection string.'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
