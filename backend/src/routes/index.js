import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';

const router = express.Router();

router.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';
  
  const status = {
    status: 'UP',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus,
    },
  };
  
  const httpStatus = dbStatus === 'UP' ? 200 : 503;
  res.status(httpStatus).json(status);
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

export default router;
