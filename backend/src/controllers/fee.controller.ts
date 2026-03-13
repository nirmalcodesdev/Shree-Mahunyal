import { Response } from 'express';
import { AuthRequest } from '../types';
import FeePayment from '../models/FeePayment.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class FeeController {
  getAllFeePayments = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.class) filter.class = req.query.class;

    const payments = await FeePayment.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await FeePayment.countDocuments(filter);

    sendPaginatedResponse(res, payments, page, limit, total, 'Fee payments retrieved successfully');
  });

  getFeePaymentById = catchAsync(async (req: AuthRequest, res: Response) => {
    const payment = await FeePayment.findById(req.params.id);
    if (!payment) {
      throw new NotFoundError('Fee payment not found');
    }
    sendSuccess(res, payment, 'Fee payment retrieved successfully');
  });

  createFeePayment = catchAsync(async (req: AuthRequest, res: Response) => {
    const payment = await FeePayment.create(req.body);
    sendSuccess(res, payment, 'Fee payment created successfully', 201);
  });

  updateFeePayment = catchAsync(async (req: AuthRequest, res: Response) => {
    const payment = await FeePayment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!payment) {
      throw new NotFoundError('Fee payment not found');
    }
    sendSuccess(res, payment, 'Fee payment updated successfully');
  });

  deleteFeePayment = catchAsync(async (req: AuthRequest, res: Response) => {
    const payment = await FeePayment.findByIdAndDelete(req.params.id);
    if (!payment) {
      throw new NotFoundError('Fee payment not found');
    }
    sendSuccess(res, null, 'Fee payment deleted successfully');
  });
}

export default new FeeController();
