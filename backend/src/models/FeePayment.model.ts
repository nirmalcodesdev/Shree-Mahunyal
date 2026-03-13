import mongoose, { Schema, Document } from 'mongoose';

export interface IFeePayment extends Document {
  studentId: string;
  studentName: string;
  class: string;
  section: string;
  feeType: string;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  paymentDate?: Date;
  dueDate: Date;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  receiptNumber?: string;
  paymentMethod?: 'cash' | 'bank' | 'online';
  remarks?: string;
}

const feePaymentSchema = new Schema<IFeePayment>(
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
    section: {
      type: String,
      required: [true, 'Section is required'],
    },
    feeType: {
      type: String,
      required: [true, 'Fee type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
    },
    paidAmount: {
      type: Number,
      default: 0,
    },
    dueAmount: {
      type: Number,
      required: true,
    },
    paymentDate: {
      type: Date,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: ['paid', 'partial', 'pending', 'overdue'],
      default: 'pending',
    },
    receiptNumber: {
      type: String,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank', 'online'],
    },
    remarks: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

feePaymentSchema.index({ studentId: 1 });
feePaymentSchema.index({ status: 1 });
feePaymentSchema.index({ dueDate: 1 });

export default mongoose.model<IFeePayment>('FeePayment', feePaymentSchema);
