import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryImage extends Document {
  title: string;
  url: string;
  type: 'image' | 'video';
  category: 'campus' | 'events' | 'sports' | 'cultural' | 'academic' | 'facilities';
  date: Date;
  description?: string;
  thumbnailUrl?: string;
  duration?: number;
  groupId?: string;
  groupTitle?: string;
  orderInGroup?: number;
}

const galleryImageSchema = new Schema<IGalleryImage>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 3,
      maxlength: 200,
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: ['image', 'video'],
      default: 'image',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['campus', 'events', 'sports', 'cultural', 'academic', 'facilities'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    duration: {
      type: Number,
      min: 0,
    },
    groupId: {
      type: String,
      trim: true,
    },
    groupTitle: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    orderInGroup: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

galleryImageSchema.index({ category: 1 });
galleryImageSchema.index({ date: -1 });
galleryImageSchema.index({ groupId: 1 });
galleryImageSchema.index({ groupId: 1, orderInGroup: 1 });

export default mongoose.model<IGalleryImage>('GalleryImage', galleryImageSchema);
