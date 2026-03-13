import mongoose, { Schema, Document } from 'mongoose';

export interface ILibraryItem extends Document {
  title: string;
  author: string;
  subject: string;
  class: string;
  type: 'book' | 'notes' | 'paper' | 'reference';
  fileUrl: string;
  fileSize: string;
  thumbnailUrl?: string;
  downloads: number;
  uploadedBy: string;
  description?: string;
}

const libraryItemSchema = new Schema<ILibraryItem>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
    },
    type: {
      type: String,
      enum: ['book', 'notes', 'paper', 'reference'],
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
    thumbnailUrl: {
      type: String,
    },
    downloads: {
      type: Number,
      default: 0,
    },
    uploadedBy: {
      type: String,
      required: [true, 'Uploader is required'],
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

libraryItemSchema.index({ class: 1, subject: 1 });
libraryItemSchema.index({ type: 1 });
libraryItemSchema.index({ title: 'text', author: 'text', subject: 'text' });

export default mongoose.model<ILibraryItem>('LibraryItem', libraryItemSchema);
