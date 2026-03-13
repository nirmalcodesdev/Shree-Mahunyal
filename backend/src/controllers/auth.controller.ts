import { Response } from 'express';
import { AuthRequest } from '../types';
import authService from '../services/auth.service';
import catchAsync from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';

class AuthController {
  login = catchAsync(async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    sendSuccess(res, result, 'Login successful');
  });

  register = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await authService.register(req.body);

    sendSuccess(res, result, 'Registration successful', 201);
  });

  refreshToken = catchAsync(async (req: AuthRequest, res: Response) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);

    sendSuccess(res, result, 'Token refreshed successfully');
  });

  logout = catchAsync(async (req: AuthRequest, res: Response) => {
    if (req.user) {
      await authService.logout(req.user.id);
    }

    sendSuccess(res, null, 'Logout successful');
  });

  getCurrentUser = catchAsync(async (req: AuthRequest, res: Response) => {
    sendSuccess(res, req.user, 'User retrieved successfully');
  });

  forgotPassword = catchAsync(async (req: AuthRequest, res: Response) => {
    const { email } = req.body;
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await authService.requestPasswordReset(email, ipAddress, userAgent);
    sendSuccess(res, null, result.message);
  });

  resetPassword = catchAsync(async (req: AuthRequest, res: Response) => {
    const { token, password } = req.body;
    const result = await authService.resetPassword(token, password);
    sendSuccess(res, null, result.message);
  });

  adminResetPassword = catchAsync(async (req: AuthRequest, res: Response) => {
    const { userId } = req.body;
    const result = await authService.adminResetPassword(userId);
    sendSuccess(res, { password: result.password }, 'Password reset successfully');
  });

  requestPasswordChangeOTP = catchAsync(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const ipAddress = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const result = await authService.requestPasswordChangeOTP(userId, ipAddress, userAgent);
    sendSuccess(res, null, result.message);
  });

  verifyOTPAndChangePassword = catchAsync(async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    const { otp, newPassword } = req.body;

    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const result = await authService.verifyOTPAndChangePassword(userId, otp, newPassword);
    sendSuccess(res, null, result.message);
  });
}

export default new AuthController();
