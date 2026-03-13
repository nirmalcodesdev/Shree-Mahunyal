import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, AuthenticationError, AuthorizationError } from '../types';
import config from '../config';
import catchAsync from '../utils/catchAsync';

interface JwtPayload {
  id: string;
  email: string;
  role: string;
  studentId?: string;
  class?: string;
  stream?: string;
  section?: string;
}

export const authenticate = catchAsync(
  async (req: AuthRequest, _res: Response, next: NextFunction) => {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No token provided');
    }

    const token = authHeader.substring(7);

    try {
      // Verify token
      const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;

      // Attach user to request
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role as any,
        studentId: decoded.studentId,
        class: decoded.class,
        stream: decoded.stream,
        section: decoded.section,
      };

      next();
    } catch (error) {
      throw new AuthenticationError('Invalid or expired token');
    }
  }
);

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AuthenticationError('User not authenticated');
    }

    if (!roles.includes(req.user.role)) {
      throw new AuthorizationError('You do not have permission to perform this action');
    }

    next();
  };
};
