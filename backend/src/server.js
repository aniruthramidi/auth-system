import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';
import config from './config/environment.js';
import logger from './config/logger.js';

let server;

process.on('uncaughtException', (error) => {
  logger.error(`❌ Uncaught Exception: ${error.message}\nStack: ${error.stack}`);
  exitHandler(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error(`❌ Unhandled Promise Rejection: ${reason}`);
  exitHandler(1);
});

const startServer = async () => {
  try {
    await connectDB();
    server = app.listen(config.PORT, () => {
      logger.info(`🚀 Auth Server running on port ${config.PORT} in ${config.NODE_ENV} mode`);
    });
  } catch (error) {
    logger.error(`❌ Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

const exitHandler = (code = 0) => {
  if (server) {
    logger.warn('Shutting down server, closing active connections...');
    server.close(async () => {
      logger.info('HTTP server closed.');
      await closeDatabaseConnection();
      process.exit(code);
    });
  } else {
    process.exit(code);
  }
};

const closeDatabaseConnection = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      logger.info('MongoDB connection closed.');
    }
  } catch (err) {
    logger.error(`Error closing MongoDB connection: ${err.message}`);
  }
};

process.on('SIGTERM', () => {
  logger.warn('⚠️ SIGTERM received. Starting graceful shutdown...');
  exitHandler(0);
});

process.on('SIGINT', () => {
  logger.warn('⚠️ SIGINT (Ctrl+C) received. Starting graceful shutdown...');
  
  setTimeout(() => {
    logger.error('Forcefully shutting down because graceful shutdown took too long.');
    process.exit(1);
  }, 10000).unref();

  exitHandler(0);
});
