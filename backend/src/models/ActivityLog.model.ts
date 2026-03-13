import mongoose, { Schema, Document } from 'mongoose';

export interface IActivityLog extends Document {
  action: string;
  user: string;
  details?: string;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    action: {
      type: String,
      required: [true, 'Action is required'],
    },
    user: {
      type: String,
      required: [true, 'User is required'],
    },
    details: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1 });

export default mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
