import mongoose, { Schema, Document } from 'mongoose';

export interface IStudent extends Document {
  studentId: string;
  name: string;
  email: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string | null;
  rollNumber: number;
  phone: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  dateOfBirth: Date;
  enrollmentDate: Date;
  status: 'active' | 'inactive' | 'graduated';
  avatar?: string;
}

const studentSchema = new Schema<IStudent>(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
    },
    stream: {
      type: String,
      enum: ['General', 'Technical'],
      default: null,
      required: false,
      validate: {
        validator: function (this: any, value: string) {
          // Get class from current document or object
          const className = this.class;
          if (!className) return true; // Can't validate without class

          // Stream is required for classes 9-12
          const isHigherClass = ['9', '10', '11', '12'].includes(className);
          if (isHigherClass && !value) {
            return false;
          }
          return true;
        },
        message: 'Stream is required for classes 9-12'
      }
    },
    section: {
      type: String,
      required: false,
      default: null,
    },
    rollNumber: {
      type: Number,
      required: [true, 'Roll number is required'],
      default: 0
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    guardianName: {
      type: String,
      required: [true, 'Guardian name is required'],
    },
    guardianPhone: {
      type: String,
      required: [true, 'Guardian phone is required'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    enrollmentDate: {
      type: Date,
      required: [true, 'Enrollment date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'graduated'],
      default: 'active',
    },
    avatar: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
// Note: studentId and email already have unique indexes from schema definition above
studentSchema.index({ class: 1, section: 1 });
studentSchema.index({ class: 1, stream: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ name: 'text' });

export default mongoose.model<IStudent>('Student', studentSchema);
