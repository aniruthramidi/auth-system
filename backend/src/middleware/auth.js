import jwt from 'jsonwebtoken';
import config from '../config/environment.js';
import User from '../models/user.model.js';
import ApiError from '../utils/ApiError.js';
import catchAsync from '../utils/catchAsync.js';

const auth = (...requiredRoles) => catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Please authenticate');
  }

  const token = authHeader.split(' ')[1];
  
  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    
    if (!payload.sub) {
      throw new ApiError(401, 'Invalid authentication token');
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    // Role verification check
    if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
      throw new ApiError(403, 'Forbidden');
    }

    // Attach user to req object
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Access token expired');
    }
    throw new ApiError(401, 'Please authenticate');
  }
});

export default auth;
