import mongoose, { Schema, Document } from 'mongoose';

export interface IResultSchedule extends Document {
  // Link to exam schedule (optional)
  examScheduleId?: string;
  
  // Exam details
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test' | 'Mid Term' | 'Pre-Board';
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  academicYear: string;
  
  // Publication scheduling
  scheduledPublishDate: Date;
  scheduledPublishTime: string; // Format: "HH:MM" (24-hour)
  isPublished: boolean;
  publishedAt?: Date;
  actualPublishDate?: Date; // When it was actually published (may differ from scheduled)
  
  // Auto-publish settings
  autoPublish: boolean; // If true, automatically publish at scheduled time
  
  // Notifications
  notifyStudents: boolean; // Send notifications to students when published
  notifyBeforeDays: number[]; // Days before to send reminder notifications [7, 3, 1]
  lastNotificationSent?: Date;
  notificationsSent: Array<{
    type: 'reminder' | 'published';
    sentAt: Date;
    daysBefore?: number;
  }>;
  
  // Status
  status: 'scheduled' | 'published' | 'cancelled' | 'delayed';
  
  // Metadata
  createdBy: string;
  publishedBy?: string;
  remarks?: string;
  cancellationReason?: string;
  
  // Results summary (populated after publishing)
  totalStudents?: number;
  publishedResults?: number;
  unpublishedResults?: number;
}

const resultScheduleSchema = new Schema<IResultSchedule>(
  {
    examScheduleId: {
      type: String,
      ref: 'ExamSchedule',
      required: false,
      index: true,
    },
    examType: {
      type: String,
      enum: ['First Term', 'Second Term', 'Final', 'Unit Test', 'Mid Term', 'Pre-Board'],
      required: [true, 'Exam type is required'],
      index: true,
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
      index: true,
    },
    stream: {
      type: String,
      enum: ['General', 'Technical'],
      required: function(this: any) {
        return ['9', '10', '11', '12'].includes(this.class);
      },
    },
    section: {
      type: String,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      index: true,
    },
    scheduledPublishDate: {
      type: Date,
      required: [true, 'Scheduled publish date is required'],
      index: true,
    },
    scheduledPublishTime: {
      type: String,
      required: [true, 'Scheduled publish time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format. Use HH:MM'],
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    actualPublishDate: {
      type: Date,
    },
    autoPublish: {
      type: Boolean,
      default: true,
    },
    notifyStudents: {
      type: Boolean,
      default: true,
    },
    notifyBeforeDays: {
      type: [Number],
      default: [7, 3, 1], // Notify 7 days, 3 days, and 1 day before
    },
    lastNotificationSent: {
      type: Date,
    },
    notificationsSent: {
      type: [{
        type: {
          type: String,
          enum: ['reminder', 'published'],
          required: true,
        },
        sentAt: {
          type: Date,
          required: true,
        },
        daysBefore: {
          type: Number,
        },
      }],
      default: [],
    },
    status: {
      type: String,
      enum: ['scheduled', 'published', 'cancelled', 'delayed'],
      default: 'scheduled',
      index: true,
    },
    createdBy: {
      type: String,
      required: [true, 'Creator is required'],
    },
    publishedBy: {
      type: String,
    },
    remarks: {
      type: String,
      maxlength: 500,
    },
    cancellationReason: {
      type: String,
      maxlength: 500,
    },
    totalStudents: {
      type: Number,
      min: 0,
    },
    publishedResults: {
      type: Number,
      min: 0,
    },
    unpublishedResults: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
resultScheduleSchema.index({ class: 1, examType: 1, academicYear: 1 });
resultScheduleSchema.index({ status: 1, scheduledPublishDate: 1 });
resultScheduleSchema.index({ isPublished: 1, autoPublish: 1 });
resultScheduleSchema.index({ class: 1, stream: 1, section: 1, examType: 1, academicYear: 1 });

// Pre-save validation
resultScheduleSchema.pre('save', function(next) {
  // Ensure scheduled date is in the future (only for new schedules)
  if (this.isNew && this.scheduledPublishDate < new Date()) {
    return next(new Error('Scheduled publish date must be in the future'));
  }
  
  // If published, ensure publishedAt is set
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  // If published, update status
  if (this.isPublished && this.status === 'scheduled') {
    this.status = 'published';
  }
  
  next();
});

// Virtual field: scheduled datetime as ISO string
resultScheduleSchema.virtual('scheduledDateTime').get(function() {
  const [hours, minutes] = this.scheduledPublishTime.split(':');
  const date = new Date(this.scheduledPublishDate);
  date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  return date;
});

// Virtual field: days until publish
resultScheduleSchema.virtual('daysUntilPublish').get(function() {
  if (this.isPublished) return 0;
  const now = new Date();
  const scheduled = this.scheduledDateTime;
  const diffTime = scheduled.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual field: is overdue (should have been published)
resultScheduleSchema.virtual('isOverdue').get(function() {
  if (this.isPublished || this.status !== 'scheduled') return false;
  return new Date() > this.scheduledDateTime;
});

// Ensure virtuals are included in JSON
resultScheduleSchema.set('toJSON', { virtuals: true });
resultScheduleSchema.set('toObject', { virtuals: true });

export default mongoose.model<IResultSchedule>('ResultSchedule', resultScheduleSchema);
