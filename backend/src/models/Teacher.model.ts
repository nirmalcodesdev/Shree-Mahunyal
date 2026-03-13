import mongoose, { Schema, Document } from 'mongoose';

export interface ITeacher extends Document {
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  designation: 'Principal' | 'Vice Principal' | 'Senior Teacher' | 'Teacher' | 'Assistant Teacher';
  qualification: string;
  experience: string;
  dateOfJoining: Date;
  subjects: string[];
  classes: string[];
  salary?: number;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
}

const teacherSchema = new Schema<ITeacher>(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Teacher name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
    },
    designation: {
      type: String,
      enum: ['Principal', 'Vice Principal', 'Senior Teacher', 'Teacher', 'Assistant Teacher'],
      required: true,
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
    },
    experience: {
      type: String,
      required: [true, 'Experience is required'],
    },
    dateOfJoining: {
      type: Date,
      required: [true, 'Date of joining is required'],
    },
    subjects: {
      type: [String],
      default: [],
    },
    classes: {
      type: [String],
      default: [],
    },
    salary: {
      type: Number,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on-leave'],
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

teacherSchema.index({ department: 1 });
teacherSchema.index({ status: 1 });

export default mongoose.model<ITeacher>('Teacher', teacherSchema);
