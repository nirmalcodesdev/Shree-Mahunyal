import { Request, Response, NextFunction } from 'express';
import { AppError } from '../types';
import logger from '../utils/logger';
import config from '../config';

const errorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  // Don't try to send response if headers already sent
  if (res.headersSent) {
    return _next(err);
  }

  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  logger.error('Error Handler Triggered:', {
    message: err.message,
    name: err.name,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue)[0];
    const message = `${field} already exists`;
    error = new AppError(message, 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values((err as any).errors)
      .map((e: any) => e.message)
      .join(', ');
    error = new AppError(message, 400);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = new AppError(message, 401);
  }

  const statusCode = (error as AppError).statusCode || 500;
  const message = error.message || 'Internal server error';

  console.log('Sending error response:', { statusCode, message }); // Debug log

  res.status(statusCode).json({
    success: false,
    message,
    error: message,
    ...(config.env === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;
