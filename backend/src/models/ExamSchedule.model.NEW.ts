import mongoose, { Schema, Document } from 'mongoose';

export interface IExamSchedule extends Document {
  title: string; // e.g., "First Term Examination 2024"
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test';
  stream: 'General' | 'Technical';
  classFrom: number; // 1-12
  classTo: number; // 1-12
  academicYear: string;
  scheduleImage: string; // Required - contains all exam details
  description?: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const examScheduleSchema = new Schema<IExamSchedule>(
  {
    title: {
      type: String,
      required: [true, 'Schedule title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    examType: {
      type: String,
      enum: {
        values: ['First Term', 'Second Term', 'Final', 'Unit Test'],
        message: '{VALUE} is not a valid exam type',
      },
      required: [true, 'Exam type is required'],
    },
    stream: {
      type: String,
      enum: {
        values: ['General', 'Technical'],
        message: '{VALUE} is not a valid stream',
      },
      required: [true, 'Stream is required'],
      index: true,
    },
    classFrom: {
      type: Number,
      required: [true, 'Starting class is required'],
      min: [1, 'Class must be at least 1'],
      max: [12, 'Class must be at most 12'],
    },
    classTo: {
      type: Number,
      required: [true, 'Ending class is required'],
      min: [1, 'Class must be at least 1'],
      max: [12, 'Class must be at most 12'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    scheduleImage: {
      type: String,
      required: [true, 'Schedule image/PDF is required'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validation: classFrom <= classTo
examScheduleSchema.pre('save', function (next) {
  if (this.classFrom > this.classTo) {
    return next(new Error('Starting class must be less than or equal to ending class'));
  }

  // Technical stream validation
  if (this.stream === 'Technical' && (this.classFrom < 9 || this.classTo < 9)) {
    return next(new Error('Technical stream is only available for classes 9-12'));
  }

  next();
});

// Indexes for efficient queries
examScheduleSchema.index({ stream: 1, examType: 1, academicYear: 1 });
examScheduleSchema.index({ classFrom: 1, classTo: 1 });
examScheduleSchema.index({ isPublished: 1, createdAt: -1 });

export default mongoose.model<IExamSchedule>('ExamSchedule', examScheduleSchema);
