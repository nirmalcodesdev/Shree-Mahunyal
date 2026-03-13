import mongoose, { Schema, Document } from 'mongoose';

export interface IOTP extends Document {
  userId: string;
  email: string;
  otp: string;
  purpose: 'password_change' | 'email_verification' | 'login_verification';
  expiresAt: Date;
  used: boolean;
  usedAt?: Date;
  attempts: number;
  maxAttempts: number;
  ipAddress?: string;
  userAgent?: string;
}

const otpSchema = new Schema<IOTP>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      enum: ['password_change', 'email_verification', 'login_verification'],
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    used: {
      type: Boolean,
      default: false,
      index: true,
    },
    usedAt: {
      type: Date,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    maxAttempts: {
      type: Number,
      default: 3,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for cleanup of expired OTPs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Compound index for efficient queries
otpSchema.index({ userId: 1, purpose: 1, used: 0 });

export default mongoose.model<IOTP>('OTP', otpSchema);
