import { Response } from 'express';
import { AuthRequest } from '../types';
import ResultSchedule from '../models/ResultSchedule.model';
import Result from '../models/Result.model';
import Student from '../models/Student.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';
import notificationService from '../services/notification.service';

class ResultScheduleController {
  // Get all result schedules
  getAllSchedules = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.class) filter.class = req.query.class;
    if (req.query.stream) filter.stream = req.query.stream;
    if (req.query.section) filter.section = req.query.section;
    if (req.query.examType) filter.examType = req.query.examType;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.isPublished !== undefined) filter.isPublished = req.query.isPublished === 'true';

    const schedules = await ResultSchedule.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ scheduledPublishDate: 1, scheduledPublishTime: 1 });
    
    const total = await ResultSchedule.countDocuments(filter);

    sendPaginatedResponse(res, schedules, page, limit, total, 'Result schedules retrieved successfully');
  });

  // Get single schedule by ID
  getScheduleById = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ResultSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Result schedule not found');
    }
    sendSuccess(res, schedule, 'Result schedule retrieved successfully');
  });

  // Create new result schedule
  createSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    const scheduleData = {
      ...req.body,
      createdBy: req.user?.email || 'Admin',
      status: 'scheduled',
      isPublished: false,
    };

    // Validate that scheduled date is in the future
    const scheduledDate = new Date(req.body.scheduledPublishDate);
    if (scheduledDate < new Date()) {
      res.status(400).json({
        success: false,
        message: 'Scheduled publish date must be in the future',
      });
      return;
    }

    // Check if schedule already exists for this class/exam/year
    const existingSchedule = await ResultSchedule.findOne({
      class: req.body.class,
      stream: req.body.stream,
      section: req.body.section,
      examType: req.body.examType,
      academicYear: req.body.academicYear,
      status: { $in: ['scheduled', 'published'] },
    });

    if (existingSchedule) {
      res.status(400).json({
        success: false,
        message: 'A result schedule already exists for this class and exam type',
      });
      return;
    }

    const schedule = await ResultSchedule.create(scheduleData);

    // Send notification to students about scheduled results
    if (schedule.notifyStudents) {
      try {
        await this.notifyStudentsAboutSchedule(schedule, 'scheduled');
      } catch (error) {
        console.error('Failed to send schedule notification:', error);
      }
    }

    sendSuccess(res, schedule, 'Result schedule created successfully', 201);
  });

  // Update result schedule
  updateSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ResultSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Result schedule not found');
    }

    // Don't allow updating published schedules
    if (schedule.isPublished) {
      res.status(400).json({
        success: false,
        message: 'Cannot update a published schedule',
      });
      return;
    }

    const updatedSchedule = await ResultSchedule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    sendSuccess(res, updatedSchedule, 'Result schedule updated successfully');
  });

  // Delete result schedule
  deleteSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ResultSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Result schedule not found');
    }

    // Don't allow deleting published schedules
    if (schedule.isPublished) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete a published schedule. Cancel it instead.',
      });
      return;
    }

    await ResultSchedule.findByIdAndDelete(req.params.id);
    sendSuccess(res, null, 'Result schedule deleted successfully');
  });

  // Cancel result schedule
  cancelSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ResultSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Result schedule not found');
    }

    if (schedule.isPublished) {
      res.status(400).json({
        success: false,
        message: 'Cannot cancel a published schedule',
      });
      return;
    }

    schedule.status = 'cancelled';
    schedule.cancellationReason = req.body.reason || 'Cancelled by admin';
    await schedule.save();

    // Notify students about cancellation
    if (schedule.notifyStudents) {
      try {
        await this.notifyStudentsAboutSchedule(schedule, 'cancelled');
      } catch (error) {
        console.error('Failed to send cancellation notification:', error);
      }
    }

    sendSuccess(res, schedule, 'Result schedule cancelled successfully');
  });

  // Publish results now (override scheduled time)
  publishNow = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ResultSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Result schedule not found');
    }

    if (schedule.isPublished) {
      res.status(400).json({
        success: false,
        message: 'Results already published',
      });
      return;
    }

    // Publish all results for this class/exam/year
    const filter: any = {
      class: schedule.class,
      examType: schedule.examType,
      academicYear: schedule.academicYear,
      isPublished: false,
    };
    if (schedule.stream) filter.stream = schedule.stream;
    if (schedule.section) filter.section = schedule.section;

    const updateData = {
      isPublished: true,
      publishedAt: new Date(),
      publishedBy: req.user?.email || 'Admin',
    };

    const result = await Result.updateMany(filter, updateData);

    // Update schedule
    schedule.isPublished = true;
    schedule.publishedAt = new Date();
    schedule.actualPublishDate = new Date();
    schedule.publishedBy = req.user?.email || 'Admin';
    schedule.status = 'published';
    schedule.publishedResults = result.modifiedCount;

    // Get total students count
    const studentFilter: any = { class: schedule.class };
    if (schedule.stream) studentFilter.stream = schedule.stream;
    if (schedule.section) studentFilter.section = schedule.section;
    schedule.totalStudents = await Student.countDocuments(studentFilter);
    schedule.unpublishedResults = schedule.totalStudents - schedule.publishedResults;

    await schedule.save();

    // Notify students about published results
    if (schedule.notifyStudents) {
      try {
        await this.notifyStudentsAboutSchedule(schedule, 'published');
      } catch (error) {
        console.error('Failed to send publication notification:', error);
      }
    }

    sendSuccess(
      res,
      {
        schedule,
        publishedCount: result.modifiedCount,
      },
      `Successfully published ${result.modifiedCount} results`
    );
  });

  // Get upcoming schedules (for students)
  getUpcomingSchedules = catchAsync(async (req: AuthRequest, res: Response) => {
    const now = new Date();
    const filter: any = {
      status: 'scheduled',
      isPublished: false,
      scheduledPublishDate: { $gte: now },
    };

    // If student, filter by their class
    if (req.user?.role === 'student' && req.user?.class) {
      filter.class = req.user.class;
      if (req.user.stream) filter.stream = req.user.stream;
      if (req.user.section) filter.section = req.user.section;
    }

    const schedules = await ResultSchedule.find(filter)
      .sort({ scheduledPublishDate: 1, scheduledPublishTime: 1 })
      .limit(10);

    sendSuccess(res, schedules, 'Upcoming result schedules retrieved successfully');
  });

  // Get overdue schedules (should have been published)
  getOverdueSchedules = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedules = await ResultSchedule.find({
      status: 'scheduled',
      isPublished: false,
      autoPublish: true,
    });

    const overdue = schedules.filter(s => s.isOverdue);

    sendSuccess(res, overdue, 'Overdue schedules retrieved successfully');
  });

  // Helper: Notify students about schedule
  private async notifyStudentsAboutSchedule(
    schedule: any,
    type: 'scheduled' | 'cancelled' | 'published' | 'reminder'
  ) {
    const filter: any = { class: schedule.class };
    if (schedule.stream) filter.stream = schedule.stream;
    if (schedule.section) filter.section = schedule.section;

    const students = await Student.find(filter).select('_id name email');

    let title = '';
    let message = '';
    let notificationType: 'info' | 'warning' | 'success' = 'info';

    switch (type) {
      case 'scheduled':
        title = 'Result Publication Scheduled';
        message = `${schedule.examType} results for Class ${schedule.class} will be published on ${schedule.scheduledPublishDate.toLocaleDateString()}`;
        notificationType = 'info';
        break;
      case 'cancelled':
        title = 'Result Publication Cancelled';
        message = `${schedule.examType} results publication has been cancelled. ${schedule.cancellationReason || ''}`;
        notificationType = 'warning';
        break;
      case 'published':
        title = 'Results Published!';
        message = `${schedule.examType} results for Class ${schedule.class} are now available. Check your results now!`;
        notificationType = 'success';
        break;
      case 'reminder':
        title = 'Result Publication Reminder';
        message = `${schedule.examType} results will be published soon on ${schedule.scheduledPublishDate.toLocaleDateString()}`;
        notificationType = 'info';
        break;
    }

    // Create notifications for all students
    for (const student of students) {
      await notificationService.createNotification({
        userId: student._id.toString(),
        title,
        message,
        type: notificationType,
        link: '/results',
      });
    }

    // Update schedule notification tracking
    schedule.notificationsSent.push({
      type: type === 'reminder' ? 'reminder' : 'published',
      sentAt: new Date(),
    });
    schedule.lastNotificationSent = new Date();
    await schedule.save();
  }
}

export default new ResultScheduleController();
