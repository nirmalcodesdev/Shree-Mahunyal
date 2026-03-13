import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  admissionsOpen: boolean;
  academicYear: string;
  admissionStartDate?: Date;
  admissionEndDate?: Date;
  admissionMessage?: string;
  
  // Granular class/stream controls
  closedClasses?: string[]; // Array of classes that are closed (e.g., ['10', '11', '12'])
  closedStreams?: { class: string; streams: string[] }[]; // Class-specific stream closures
  classCapacity?: { class: string; capacity: number; currentCount: number }[]; // Seat limits per class
  
  updatedAt: Date;
  updatedBy?: string;
}

const settingsSchema = new Schema<ISettings>(
  {
    admissionsOpen: {
      type: Boolean,
      default: true,
    },
    academicYear: {
      type: String,
      default: new Date().getFullYear().toString(),
    },
    admissionStartDate: {
      type: Date,
    },
    admissionEndDate: {
      type: Date,
    },
    admissionMessage: {
      type: String,
      default: 'Admissions are currently closed. Please check back later.',
    },
    
    // Granular class/stream controls
    closedClasses: {
      type: [String],
      default: [],
    },
    closedStreams: {
      type: [{
        class: String,
        streams: [String],
      }],
      default: [],
    },
    classCapacity: {
      type: [{
        class: String,
        capacity: Number,
        currentCount: { type: Number, default: 0 },
      }],
      default: [],
    },
    
    updatedBy: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

export default mongoose.model<ISettings>('Settings', settingsSchema);
