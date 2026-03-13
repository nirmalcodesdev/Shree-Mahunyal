import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendance extends Document {
  studentId: string;
  studentName: string;
  class: string;
  stream?: 'General' | 'Technical';
  section: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'leave';
  remarks?: string;
  markedBy: string;
  markedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      ref: 'Student',
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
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
      required: false,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'leave'],
      required: true,
    },
    remarks: {
      type: String,
    },
    markedBy: {
      type: String,
      required: [true, 'Marked by is required'],
    },
    markedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Remove unique index to allow controller to handle duplicates with upsert logic
attendanceSchema.index({ studentId: 1, date: 1 });
attendanceSchema.index({ class: 1, stream: 1, section: 1, date: 1 });
attendanceSchema.index({ date: 1, class: 1 });

export default mongoose.model<IAttendance>('Attendance', attendanceSchema);
