import mongoose, { Schema, Document } from 'mongoose';

export interface IAssignment extends Document {
  title: string;
  description: string;
  subject: string;
  class: string;
  section: string;
  teacherId: string;
  teacherName: string;
  assignedDate: Date;
  dueDate: Date;
  status: 'active' | 'completed' | 'overdue';
  attachments?: string[];
  maxMarks?: number;
}

const assignmentSchema = new Schema<IAssignment>(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Assignment description is required'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
    },
    teacherId: {
      type: String,
      required: [true, 'Teacher ID is required'],
      ref: 'Teacher',
    },
    teacherName: {
      type: String,
      required: [true, 'Teacher name is required'],
    },
    assignedDate: {
      type: Date,
      required: [true, 'Assigned date is required'],
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'overdue'],
      default: 'active',
    },
    attachments: {
      type: [String],
      default: [],
    },
    maxMarks: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

assignmentSchema.index({ class: 1, section: 1 });
assignmentSchema.index({ teacherId: 1 });
assignmentSchema.index({ status: 1 });
assignmentSchema.index({ dueDate: 1 });

export default mongoose.model<IAssignment>('Assignment', assignmentSchema);
