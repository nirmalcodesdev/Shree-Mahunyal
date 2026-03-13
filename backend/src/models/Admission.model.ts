import mongoose, { Schema, Document } from 'mongoose';

export interface IAdmission extends Document {
  // Student Information
  applicantName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  nationality: string;
  
  // Contact Information
  email: string;
  phone: string;
  permanentAddress: string;
  temporaryAddress?: string;
  city: string;
  district: string;
  province: string;
  
  // Guardian Information
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  guardianRelation: string;
  guardianOccupation: string;
  guardianAddress?: string;
  
  // Emergency Contact (Secondary)
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  
  // Academic Information
  applyingForClass: string;
  stream?: 'General' | 'Technical';
  previousSchool?: string;
  previousClass?: string;
  previousPercentage?: number;
  hasTransferCertificate?: boolean;
  
  // Additional Information
  medicalConditions?: string;
  specialNeeds?: string;
  extracurricularInterests?: string;
  
  // Application Status
  status: 'pending' | 'accepted' | 'rejected' | 'waitlisted';
  reviewedAt?: Date;
  reviewedBy?: string;
  remarks?: string;
  
  // Documents
  documents: string[];
}

const admissionSchema = new Schema<IAdmission>(
  {
    // Student Information
    applicantName: {
      type: String,
      required: [true, 'Applicant name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters'],
      maxlength: [100, 'Name must not exceed 100 characters'],
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['male', 'female', 'other'],
    },
    nationality: {
      type: String,
      required: [true, 'Nationality is required'],
      default: 'Nepali',
    },
    
    // Contact Information
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9+\-\s()]*$/, 'Please provide a valid phone number'],
    },
    permanentAddress: {
      type: String,
      required: [true, 'Permanent address is required'],
      trim: true,
    },
    temporaryAddress: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
    },
    province: {
      type: String,
      required: [true, 'Province is required'],
      trim: true,
    },
    
    // Guardian Information
    guardianName: {
      type: String,
      required: [true, 'Guardian name is required'],
      trim: true,
    },
    guardianPhone: {
      type: String,
      required: [true, 'Guardian phone is required'],
      match: [/^[0-9+\-\s()]*$/, 'Please provide a valid phone number'],
    },
    guardianEmail: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    guardianRelation: {
      type: String,
      required: [true, 'Guardian relation is required'],
      enum: ['father', 'mother', 'grandfather', 'grandmother', 'uncle', 'aunt', 'brother', 'sister', 'other'],
    },
    guardianOccupation: {
      type: String,
      required: [true, 'Guardian occupation is required'],
      trim: true,
    },
    guardianAddress: {
      type: String,
      trim: true,
    },
    
    // Emergency Contact
    emergencyContactName: {
      type: String,
      trim: true,
    },
    emergencyContactPhone: {
      type: String,
      match: [/^[0-9+\-\s()]*$/, 'Please provide a valid phone number'],
    },
    emergencyContactRelation: {
      type: String,
      trim: true,
    },
    
    // Academic Information
    applyingForClass: {
      type: String,
      required: [true, 'Applying for class is required'],
    },
    stream: {
      type: String,
      enum: ['General', 'Technical'],
    },
    previousSchool: {
      type: String,
      trim: true,
    },
    previousClass: {
      type: String,
      trim: true,
    },
    previousPercentage: {
      type: Number,
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100'],
    },
    hasTransferCertificate: {
      type: Boolean,
      default: false,
    },
    
    // Additional Information
    medicalConditions: {
      type: String,
      trim: true,
    },
    specialNeeds: {
      type: String,
      trim: true,
    },
    extracurricularInterests: {
      type: String,
      trim: true,
    },
    
    // Application Status
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'waitlisted'],
      default: 'pending',
    },
    reviewedAt: {
      type: Date,
    },
    reviewedBy: {
      type: String,
    },
    remarks: {
      type: String,
      trim: true,
    },
    
    // Documents
    documents: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient querying
admissionSchema.index({ status: 1 });
admissionSchema.index({ applyingForClass: 1 });
admissionSchema.index({ createdAt: -1 });
admissionSchema.index({ email: 1 });
admissionSchema.index({ phone: 1 });

export default mongoose.model<IAdmission>('Admission', admissionSchema);
