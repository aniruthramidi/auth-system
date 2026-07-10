import mongoose from 'mongoose';
import config from './environment.js';
import logger from './logger.js';

const connectDB = async () => {
  const options = {
    autoIndex: config.NODE_ENV !== 'production',
  };

  logger.info('Connecting to MongoDB...');

  mongoose.connection.on('connected', () => {
    logger.info('🟢 Successfully connected to MongoDB.');
  });

  mongoose.connection.on('error', (err) => {
    logger.error(`❌ MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('🟡 MongoDB disconnected.');
  });

  try {
    await mongoose.connect(config.MONGODB_URI, options);
  } catch (error) {
    logger.error(`❌ Initial MongoDB connection failure: ${error.message}`);
    throw error;
  }
};

export default connectDB;
