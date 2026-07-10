import app from '../src/app.js';
import connectDB from '../src/config/db.js';
import logger from '../src/config/logger.js';

let isConnected = false;

/**
 * Serverless function entrypoint for Vercel
 */
export default async (req, res) => {
  // Ensure database is connected (connection pooling is reused)
  if (!isConnected) {
    try {
      await connectDB();
      isConnected = true;
    } catch (err) {
      logger.error(`Database connection failed in serverless function: ${err.message}`);
      return res.status(500).send({
        success: false,
        error: {
          status: 500,
          message: 'Database connection failed',
        }
      });
    }
  }
  
  // Forward request to Express app
  return app(req, res);
};
