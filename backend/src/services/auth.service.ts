import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import { AuthenticationError, ValidationError } from '../types';
import config from '../config';

class AuthService {
  async login(email: string, password: string) {
    // Find user with password field
    console.log('🔵 [Login] Attempting login for:', email);
    console.log('🔵 [Login] Password length:', password.length);

    const user = await User.findOne({ email }).select('+password');

    if (!user || !user.isActive) {
      console.log('❌ [Login] User not found or inactive');
      throw new AuthenticationError('Invalid email or password');
    }

    console.log('✅ [Login] User found:', user.email, 'Role:', user.role, 'Active:', user.isActive);
    console.log('🔵 [Login] StudentId:', user.studentId);

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    console.log('🔵 [Login] Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('❌ [Login] Password comparison failed');
      console.log('🔵 [Login] Tried password:', password);
      console.log('🔵 [Login] Password hash in DB:', user.password);
      throw new AuthenticationError('Invalid email or password');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Get student data if user is a student
    let studentData = null;
    if (user.role === 'student' && user.studentId) {
      const Student = require('../models/Student.model').default;
      studentData = await Student.findOne({ studentId: user.studentId });
    }

    // Generate tokens with student info
    const accessToken = this.generateAccessToken(user, studentData);
    const refreshToken = this.generateRefreshToken(user);

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Remove password from response
    const userObject: any = user.toObject();
    delete userObject.password;
    delete userObject.refreshToken;

    // Add student data to response
    if (studentData) {
      userObject.class = studentData.class;
      userObject.stream = studentData.stream;
      userObject.section = studentData.section;
      userObject.rollNumber = studentData.rollNumber;
    }

    return {
      user: userObject,
      accessToken,
      refreshToken,
    };
  }

  async register(data: { email: string; password: string; name: string; role?: string }) {
    // Check if user already exists
    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Create new user
    const user = await User.create({
      email: data.email,
      password: data.password,
      name: data.name,
      role: data.role || 'student',
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Remove sensitive data
    const userObject: any = user.toObject();
    delete userObject.password;
    delete userObject.refreshToken;

    return {
      user: userObject,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as any;

      // Find user
      const user = await User.findById(decoded.id).select('+refreshToken');
      if (!user || user.refreshToken !== refreshToken) {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Get student data if user is a student
      let studentData = null;
      if (user.role === 'student' && user.studentId) {
        const Student = require('../models/Student.model').default;
        studentData = await Student.findOne({ studentId: user.studentId });
      }

      // Generate new access token with student data
      const accessToken = this.generateAccessToken(user, studentData);

      return { accessToken };
    } catch (error) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  }

  async logout(userId: string) {
    const user = await User.findById(userId);
    if (user) {
      user.refreshToken = undefined;
      await user.save();
    }
  }

  async requestPasswordReset(email: string, ipAddress?: string, userAgent?: string): Promise<{ success: boolean; message: string }> {
    const PasswordReset = require('../models/PasswordReset.model').default;
    const emailService = require('./email.service').default;
    const crypto = require('crypto');

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return success to prevent email enumeration
    if (!user) {
      return {
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      };
    }

    // Check cooldown period (24 hours = 86400000 milliseconds)
    const COOLDOWN_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    if (user.lastPasswordChange) {
      const timeSinceLastChange = Date.now() - user.lastPasswordChange.getTime();

      if (timeSinceLastChange < COOLDOWN_PERIOD) {
        const remainingTime = COOLDOWN_PERIOD - timeSinceLastChange;
        const hoursRemaining = Math.ceil(remainingTime / (60 * 60 * 1000));

        console.log(`⏳ [PasswordReset] User ${user.email} is in cooldown period. ${hoursRemaining}h remaining`);

        throw new ValidationError(
          `You can only reset your password once every 24 hours. Please wait ${hoursRemaining} more hour(s) before trying again.`
        );
      }
    }

    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex');

    // Set expiration (1 hour from now)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    // Invalidate any existing reset tokens for this user
    await PasswordReset.updateMany(
      { userId: user._id.toString(), used: false },
      { used: true, usedAt: new Date() }
    );

    // Create new reset token
    await PasswordReset.create({
      userId: user._id.toString(),
      email: user.email,
      token,
      expiresAt,
      ipAddress,
      userAgent,
    });

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        token,
      });
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      // Don't throw error - token is created successfully
    }

    return {
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.',
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const PasswordReset = require('../models/PasswordReset.model').default;

    // Find valid reset token
    const resetToken = await PasswordReset.findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetToken) {
      throw new AuthenticationError('Invalid or expired reset token');
    }

    // Find user
    const user = await User.findById(resetToken.userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Update password
    user.password = newPassword; // Will be hashed by pre-save hook

    // Update lastPasswordChange timestamp for cooldown tracking
    user.lastPasswordChange = new Date();

    await user.save();

    // Mark token as used
    resetToken.used = true;
    resetToken.usedAt = new Date();
    await resetToken.save();

    console.log('✅ [PasswordReset] Password reset successfully for user:', user.email);

    return {
      success: true,
      message: 'Password reset successful. You can now login with your new password.',
    };
  }

  async adminResetPassword(userId: string): Promise<{ success: boolean; password: string }> {
    const user = await User.findById(userId)

    console.log(userId)
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Generate random password (8 characters)
    const generatePassword = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
      let password = '';
      for (let i = 0; i < 8; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return password;
    };

    const newPassword = generatePassword();

    // Update password
    user.password = newPassword; // Will be hashed by pre-save hook
    await user.save();

    // Send email notification
    const emailService = require('./email.service').default;
    const Student = require('../models/Student.model').default;

    if (user.role === 'student' && user.studentId) {
      const student = await Student.findOne({ studentId: user.studentId });
      if (student) {
        try {
          await emailService.sendPasswordResetByAdminEmail({
            email: user.email,
            name: user.name,
            password: newPassword,
            studentId: user.studentId,
            class: student.class,
            stream: student.stream,
          });
        } catch (error) {
          console.error('Failed to send password reset email:', error);
        }
      }
    }

    return {
      success: true,
      password: newPassword,
    };
  }

  async requestPasswordChangeOTP(userId: string, ipAddress?: string, userAgent?: string): Promise<{ success: boolean; message: string; cooldownRemaining?: number }> {
    const OTP = require('../models/OTP.model').default;
    const emailService = require('./email.service').default;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Check cooldown period (24 hours = 86400000 milliseconds)
    const COOLDOWN_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    if (user.lastPasswordChange) {
      const timeSinceLastChange = Date.now() - user.lastPasswordChange.getTime();

      if (timeSinceLastChange < COOLDOWN_PERIOD) {
        const remainingTime = COOLDOWN_PERIOD - timeSinceLastChange;
        const hoursRemaining = Math.ceil(remainingTime / (60 * 60 * 1000));

        console.log(`⏳ [PasswordChange] User ${user.email} is in cooldown period. ${hoursRemaining}h remaining`);

        throw new ValidationError(
          `You can only change your password once every 24 hours. Please wait ${hoursRemaining} more hour(s) before trying again.`
        );
      }
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    console.log('🔵 [OTP Create] Generating OTP for user:', user.email);
    console.log('🔵 [OTP Create] Generated OTP:', otp);
    console.log('🔵 [OTP Create] OTP type:', typeof otp);
    console.log('🔵 [OTP Create] OTP length:', otp.length);

    // Set expiration (10 minutes from now)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    console.log('🔵 [OTP Create] Expiration:', expiresAt);

    // Invalidate any existing OTPs for this user and purpose
    const invalidatedCount = await OTP.updateMany(
      { userId: user._id.toString(), purpose: 'password_change', used: false },
      { used: true, usedAt: new Date() }
    );

    console.log('🔵 [OTP Create] Invalidated', invalidatedCount.modifiedCount, 'old OTPs');

    // Create new OTP
    const newOTP = await OTP.create({
      userId: user._id.toString(),
      email: user.email,
      otp,
      purpose: 'password_change',
      expiresAt,
      ipAddress,
      userAgent,
    });

    console.log('✅ [OTP Create] OTP created successfully with ID:', newOTP._id);

    // Send OTP email
    try {
      await emailService.sendPasswordChangeOTPEmail({
        email: user.email,
        name: user.name,
        otp,
      });
    } catch (error) {
      console.error('Failed to send OTP email:', error);
      throw new Error('Failed to send OTP email');
    }

    return {
      success: true,
      message: 'OTP sent to your email address',
    };
  }

  async verifyOTPAndChangePassword(userId: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const OTP = require('../models/OTP.model').default;

    console.log('🔵 [OTP Verify] Starting verification...');
    console.log('🔵 [OTP Verify] UserId:', userId);
    console.log('🔵 [OTP Verify] Received OTP:', otp);
    console.log('🔵 [OTP Verify] OTP type:', typeof otp);
    console.log('🔵 [OTP Verify] OTP length:', otp.length);
    console.log('🔵 [OTP Verify] OTP trimmed:', otp.trim());

    // Trim OTP to remove any whitespace
    const trimmedOTP = otp.trim();

    // Find valid OTP
    const otpRecord = await OTP.findOne({
      userId,
      otp: trimmedOTP,
      purpose: 'password_change',
      used: false,
      expiresAt: { $gt: new Date() },
    });

    console.log('🔵 [OTP Verify] OTP Record found:', !!otpRecord);

    if (!otpRecord) {
      // Check what OTPs exist for this user
      const allUserOTPs = await OTP.find({
        userId,
        purpose: 'password_change',
      }).sort({ createdAt: -1 }).limit(5);

      console.log('❌ [OTP Verify] No matching OTP found');
      console.log('🔍 [OTP Verify] All OTPs for user (last 5):');
      allUserOTPs.forEach((record: any, index: number) => {
        console.log(`  ${index + 1}. OTP: "${record.otp}", Used: ${record.used}, Expired: ${record.expiresAt < new Date()}, Attempts: ${record.attempts}/${record.maxAttempts}, Created: ${record.createdAt}`);
      });

      // Increment attempts if OTP exists but is wrong
      const existingOTP = await OTP.findOne({
        userId,
        purpose: 'password_change',
        used: false,
        expiresAt: { $gt: new Date() },
      });

      if (existingOTP) {
        console.log('⚠️ [OTP Verify] Found unused OTP, incrementing attempts');
        console.log('⚠️ [OTP Verify] Expected OTP:', existingOTP.otp);
        console.log('⚠️ [OTP Verify] Received OTP:', trimmedOTP);
        console.log('⚠️ [OTP Verify] Match:', existingOTP.otp === trimmedOTP);

        existingOTP.attempts += 1;
        await existingOTP.save();

        if (existingOTP.attempts >= existingOTP.maxAttempts) {
          existingOTP.used = true;
          existingOTP.usedAt = new Date();
          await existingOTP.save();
          console.log('❌ [OTP Verify] Max attempts exceeded, OTP invalidated');
          throw new AuthenticationError('Maximum OTP attempts exceeded. Please request a new OTP.');
        }

        console.log(`❌ [OTP Verify] Wrong OTP. Attempts: ${existingOTP.attempts}/${existingOTP.maxAttempts}`);
      } else {
        console.log('❌ [OTP Verify] No valid unused OTP found for user');
      }

      throw new AuthenticationError('Invalid or expired OTP');
    }

    console.log('✅ [OTP Verify] OTP verified successfully');

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      throw new AuthenticationError('User not found');
    }

    // Update password
    user.password = newPassword; // Will be hashed by pre-save hook

    // Update lastPasswordChange timestamp
    user.lastPasswordChange = new Date();

    // Invalidate refresh token to force re-login with new password
    user.refreshToken = undefined;
    await user.save();

    // Mark OTP as used
    otpRecord.used = true;
    otpRecord.usedAt = new Date();
    await otpRecord.save();

    // Send confirmation email
    const emailService = require('./email.service').default;
    try {
      await emailService.sendPasswordChangedConfirmationEmail({
        email: user.email,
        name: user.name,
      });
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
    }

    console.log('✅ [PasswordChange] Password changed and tokens invalidated for user:', user.email);

    return {
      success: true,
      message: 'Password changed successfully. Please login again with your new password.',
    };
  }

  private generateAccessToken(user: any, studentData?: any): string {
    const payload: any = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    // Always include studentId for student users (needed for fetching student data)
    if (user.role === 'student' && user.studentId) {
      payload.studentId = user.studentId;

      // Include additional student data if available
      if (studentData) {
        payload.class = studentData.class;
        payload.stream = studentData.stream;
        payload.section = studentData.section;
      }
    }

    return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn } as jwt.SignOptions);
  }

  private generateRefreshToken(user: any): string {
    return jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
      },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiresIn } as jwt.SignOptions
    );
  }
}

export default new AuthService();
