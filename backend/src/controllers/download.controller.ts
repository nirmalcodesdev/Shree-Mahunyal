import { Response } from 'express';
import { AuthRequest } from '../types';
import DownloadResource from '../models/DownloadResource.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class DownloadController {
  getAllResources = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.category) filter.category = req.query.category;

    const resources = await DownloadResource.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    const total = await DownloadResource.countDocuments(filter);

    sendPaginatedResponse(
      res,
      resources,
      page,
      limit,
      total,
      'Download resources retrieved successfully'
    );
  });

  getResourceById = catchAsync(async (req: AuthRequest, res: Response) => {
    const resource = await DownloadResource.findById(req.params.id);
    if (!resource) {
      throw new NotFoundError('Download resource not found');
    }
    sendSuccess(res, resource, 'Download resource retrieved successfully');
  });

  createResource = catchAsync(async (req: AuthRequest, res: Response) => {
    const resource = await DownloadResource.create(req.body);
    sendSuccess(res, resource, 'Download resource created successfully', 201);
  });

  updateResource = catchAsync(async (req: AuthRequest, res: Response) => {
    const resource = await DownloadResource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) {
      throw new NotFoundError('Download resource not found');
    }
    sendSuccess(res, resource, 'Download resource updated successfully');
  });

  deleteResource = catchAsync(async (req: AuthRequest, res: Response) => {
    const resource = await DownloadResource.findByIdAndDelete(req.params.id);
    if (!resource) {
      throw new NotFoundError('Download resource not found');
    }
    sendSuccess(res, null, 'Download resource deleted successfully');
  });
}

export default new DownloadController();
