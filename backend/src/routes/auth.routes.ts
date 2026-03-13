import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { loginSchema, registerSchema, refreshTokenSchema } from '../validators/auth.validator';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/register', validate(registerSchema), authController.register);
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);

// Password reset routes
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/admin-reset-password', authenticate, authorize('admin'), authController.adminResetPassword);

// Password change with OTP (authenticated users)
router.post('/request-password-change-otp', authenticate, authController.requestPasswordChangeOTP);
router.post('/verify-otp-change-password', authenticate, authController.verifyOTPAndChangePassword);

export default router;
