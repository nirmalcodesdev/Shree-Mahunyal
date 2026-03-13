import mongoose, { Schema, Document } from 'mongoose';

export interface INotice extends Document {
  title: string;
  content: string;
  priority: 'urgent' | 'general';
  createdBy: string;
  viewCount: number;
  isPublished: boolean;
  expiresAt?: Date;
}

const noticeSchema = new Schema<INotice>(
  {
    title: {
      type: String,
      required: [true, 'Notice title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Notice content is required'],
    },
    priority: {
      type: String,
      enum: ['urgent', 'general'],
      default: 'general',
    },
    createdBy: {
      type: String,
      required: [true, 'Creator name is required'],
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

noticeSchema.index({ priority: 1 });
noticeSchema.index({ isPublished: 1 });
noticeSchema.index({ createdAt: -1 });

export default mongoose.model<INotice>('Notice', noticeSchema);
