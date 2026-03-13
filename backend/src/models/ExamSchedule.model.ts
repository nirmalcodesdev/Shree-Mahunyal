import mongoose, { Schema, Document } from 'mongoose';

export interface IExamSchedule extends Document {
  examName: string;
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test';
  stream: 'General' | 'Technical';
  classRange: {
    from: number;
    to: number;
  };
  class: string; // Keep for backwards compatibility
  subject?: string; // Optional - included in image
  date?: Date; // Optional - included in image
  startTime?: string; // Optional - included in image
  endTime?: string; // Optional - included in image
  room?: string; // Optional - included in image
  fullMarks?: number; // Optional - included in image
  passMarks?: number; // Optional - included in image
  academicYear: string;
  description?: string;
  invigilator?: string;
  scheduleImage?: string; // Now the main source of schedule info
}

const examScheduleSchema = new Schema<IExamSchedule>(
  {
    examName: {
      type: String,
      required: [true, 'Exam name is required'],
    },
    examType: {
      type: String,
      enum: ['First Term', 'Second Term', 'Final', 'Unit Test'],
      required: true,
    },
    stream: {
      type: String,
      enum: ['General', 'Technical'],
      required: [true, 'Stream is required'],
      index: true,
    },
    classRange: {
      from: {
        type: Number,
        required: [true, 'Class range from is required'],
        min: [1, 'Class must be at least 1'],
        max: [12, 'Class must be at most 12'],
      },
      to: {
        type: Number,
        required: [true, 'Class range to is required'],
        min: [1, 'Class must be at least 1'],
        max: [12, 'Class must be at most 12'],
      },
    },
    class: {
      type: String,
      required: false, // Optional for backwards compatibility
    },
    subject: {
      type: String,
      required: false, // Optional - details in image
    },
    date: {
      type: Date,
      required: false, // Optional - details in image
    },
    startTime: {
      type: String,
      required: false, // Optional - details in image
    },
    endTime: {
      type: String,
      required: false, // Optional - details in image
    },
    room: {
      type: String,
      required: false, // Optional - details in image
    },
    fullMarks: {
      type: Number,
      required: false, // Optional - details in image
    },
    passMarks: {
      type: Number,
      required: false, // Optional - details in image
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
    },
    description: {
      type: String,
      required: false,
    },
    invigilator: {
      type: String,
      required: false,
    },
    scheduleImage: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Validation: Ensure classRange.from <= classRange.to
examScheduleSchema.pre('save', function (next) {
  if (this.classRange.from > this.classRange.to) {
    next(new Error('Class range "from" must be less than or equal to "to"'));
  } else {
    next();
  }
});

examScheduleSchema.index({ class: 1, examType: 1, academicYear: 1 });
examScheduleSchema.index({ stream: 1, examType: 1, academicYear: 1 });
examScheduleSchema.index({ date: 1 });
examScheduleSchema.index({ 'classRange.from': 1, 'classRange.to': 1 });

export default mongoose.model<IExamSchedule>('ExamSchedule', examScheduleSchema);
