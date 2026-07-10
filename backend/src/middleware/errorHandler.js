import mongoose from 'mongoose';
import config from '../config/environment.js';
import logger from '../config/logger.js';
import ApiError from '../utils/ApiError.js';

export const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || (error instanceof mongoose.Error ? 400 : 500);
    let message = error.message || 'Internal Server Error';
    
    if (error instanceof mongoose.Error.CastError) {
      statusCode = 400;
      message = `Invalid format for field: ${error.path}`;
    }
    
    if (error instanceof mongoose.Error.ValidationError) {
      statusCode = 400;
      message = error.message;
    }

    if (error.code === 11000) {
      statusCode = 409;
      const field = Object.keys(error.keyValue)[0];
      message = `Duplicate field value entered: ${field}. Please use another value.`;
    }

    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;
  
  if (config.NODE_ENV === 'production' && !err.isOperational) {
    statusCode = 500;
    message = 'Internal Server Error';
  }

  res.locals.errorMessage = err.message;

  const response = {
    success: false,
    error: {
      status: statusCode,
      message,
      ...(config.NODE_ENV === 'development' && { stack: err.stack }),
    },
  };

  if (statusCode >= 500) {
    logger.error(`[HTTP 5XX ERROR] ${req.method} ${req.originalUrl} - ${err.message}\nStack: ${err.stack}`);
  } else {
    logger.warn(`[HTTP 4XX CLIENT WARNING] ${req.method} ${req.originalUrl} - ${statusCode} - ${err.message}`);
  }

  res.status(statusCode).send(response);
};
