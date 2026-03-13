import mongoose, { Schema, Document } from 'mongoose';

export interface IDownloadResource extends Document {
  title: string;
  category: 'forms' | 'syllabus' | 'calendar' | 'guidelines' | 'reports';
  fileUrl: string;
  fileSize: string;
  description?: string;
}

const downloadResourceSchema = new Schema<IDownloadResource>(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['forms', 'syllabus', 'calendar', 'guidelines', 'reports'],
      required: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileSize: {
      type: String,
      required: [true, 'File size is required'],
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

downloadResourceSchema.index({ category: 1 });
downloadResourceSchema.index({ createdAt: -1 });

export default mongoose.model<IDownloadResource>('DownloadResource', downloadResourceSchema);
