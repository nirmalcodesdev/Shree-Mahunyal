import { Response } from 'express';
import { AuthRequest } from '../types';
import noticeService from '../services/notice.service';
import notificationService from '../services/notification.service';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';

class NoticeController {
  getAllNotices = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filters = {
      priority: req.query.priority as string,
      isPublished: req.query.isPublished as string,
    };

    const { notices, total } = await noticeService.getAllNotices(filters, skip, limit);

    sendPaginatedResponse(res, notices, page, limit, total, 'Notices retrieved successfully');
  });

  getNoticeById = catchAsync(async (req: AuthRequest, res: Response) => {
    const notice = await noticeService.getNoticeById(req.params.id);
    sendSuccess(res, notice, 'Notice retrieved successfully');
  });

  createNotice = catchAsync(async (req: AuthRequest, res: Response) => {
    // Automatically set createdBy from authenticated user
    const noticeData = {
      ...req.body,
      createdBy: req.user?.email || 'Admin',
    };
    const notice = await noticeService.createNotice(noticeData);
    
    // Send notifications if notice is published
    if (notice.isPublished) {
      await notificationService.notifyNewNotice(
        notice.title,
        notice.priority
      );
    }
    
    sendSuccess(res, notice, 'Notice created successfully', 201);
  });

  updateNotice = catchAsync(async (req: AuthRequest, res: Response) => {
    const notice = await noticeService.updateNotice(req.params.id, req.body);
    sendSuccess(res, notice, 'Notice updated successfully');
  });

  deleteNotice = catchAsync(async (req: AuthRequest, res: Response) => {
    await noticeService.deleteNotice(req.params.id);
    sendSuccess(res, null, 'Notice deleted successfully');
  });

  incrementViewCount = catchAsync(async (req: AuthRequest, res: Response) => {
    const notice = await noticeService.incrementViewCount(req.params.id);
    sendSuccess(res, notice, 'View count incremented');
  });
}

export default new NoticeController();
