import { Response } from 'express';
import { AuthRequest } from '../types';
import Student from '../models/Student.model';
import Teacher from '../models/Teacher.model';
import Notice from '../models/Notice.model';
import Admission from '../models/Admission.model';
import LibraryItem from '../models/LibraryItem.model';
import ActivityLog from '../models/ActivityLog.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';

class DashboardController {
  getStats = catchAsync(async (_req: AuthRequest, res: Response) => {
    const [totalStudents, totalTeachers, activeNotices, pendingAdmissions, totalDownloads] =
      await Promise.all([
        Student.countDocuments({ status: 'active' }),
        Teacher.countDocuments({ status: 'active' }),
        Notice.countDocuments({ isPublished: true }),
        Admission.countDocuments({ status: 'pending' }),
        LibraryItem.aggregate([{ $group: { _id: null, total: { $sum: '$downloads' } } }]),
      ]);

    const stats = {
      totalStudents,
      totalTeachers,
      activeNotices,
      pendingAdmissions,
      totalDownloads: totalDownloads[0]?.total || 0,
      totalClasses: 10, // This could be dynamic based on your data
    };

    sendSuccess(res, stats, 'Dashboard stats retrieved successfully');
  });


  getEnrollmentTrend = catchAsync(async (_req: AuthRequest, res: Response) => {
    // Get enrollment data for the last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const enrollmentData = await Student.aggregate([
      {
        $match: {
          enrollmentDate: { $gte: twelveMonthsAgo },
          status: { $in: ['active', 'graduated'] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$enrollmentDate' },
            month: { $month: '$enrollmentDate' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format data for chart - fill in missing months with 0
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedData = [];

    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - (11 - i));
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = months[date.getMonth()];

      const found = enrollmentData.find(
        d => d._id.year === year && d._id.month === month
      );

      formattedData.push({
        month: monthName,
        students: found ? found.count : 0,
        fullDate: `${year}-${month.toString().padStart(2, '0')}`
      });
    }

    sendSuccess(res, formattedData, 'Enrollment trend retrieved successfully');
  });

  getActivityLogs = catchAsync(async (req: AuthRequest, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 10;

    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit);

    sendSuccess(res, logs, 'Activity logs retrieved successfully');
  });

  createActivityLog = catchAsync(async (req: AuthRequest, res: Response) => {
    const log = await ActivityLog.create({
      ...req.body,
      user: req.user?.email || 'System',
    });

    sendSuccess(res, log, 'Activity log created successfully', 201);
  });
}

export default new DashboardController();
