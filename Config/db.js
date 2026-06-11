const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

// Set fallback DNS servers to resolve MongoDB Atlas SRV records correctly on local networks
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (error) {
  // Proceed with system default DNS
}

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;