require('dotenv').config();

const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config/config');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log(`MongoDB Connected: localhost:27017`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(config.PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║   🚀 AI Meeting Notes Formatter API                        ║
║   Server: http://localhost:${config.PORT}                         ║
║   Database: MongoDB (localhost:27017)                      ║
╚════════════════════════════════════════════════════════════╝
    `);
  });
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  process.exit(1);
});

startServer();
