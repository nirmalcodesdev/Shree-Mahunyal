import { Response } from 'express';
import { AuthRequest } from '../types';
import Attendance from '../models/Attendance.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class AttendanceController {
  /**
   * Get all attendance records with filtering
   */
  getAllAttendance = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    // Build filter
    const filter: any = {};

    if (req.query.studentId) {
      filter.studentId = req.query.studentId;
    }

    if (req.query.class) {
      filter.class = req.query.class;
    }

    if (req.query.stream) {
      filter.stream = req.query.stream;
    }

    if (req.query.section) {
      filter.section = req.query.section;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Handle date filtering - match entire day
    if (req.query.date) {
      const dateString = req.query.date as string;
      const date = new Date(dateString);

      // Get start and end of day in UTC
      const startOfDay = new Date(date);
      startOfDay.setUTCHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setUTCHours(23, 59, 59, 999);

      filter.date = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    const attendance = await Attendance.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ date: -1, createdAt: -1 });

    const total = await Attendance.countDocuments(filter);

    sendPaginatedResponse(res, attendance, page, limit, total, 'Attendance retrieved successfully');
  });

  /**
   * Get single attendance record by ID
   */
  getAttendanceById = catchAsync(async (req: AuthRequest, res: Response) => {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      throw new NotFoundError('Attendance record not found');
    }

    sendSuccess(res, attendance, 'Attendance retrieved successfully');
  });

  /**
   * Mark or update attendance (smart upsert)
   */
  markAttendance = catchAsync(async (req: AuthRequest, res: Response): Promise<any> => {
    const { studentId, studentName, class: className, stream, section, date, status, remarks } = req.body;

    // Validate required fields
    if (!studentId || !className || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: studentId, class, date, and status are required'
      });
    }

    // Parse date to ensure we match the entire day
    const attendanceDate = new Date(date);
    const startOfDay = new Date(attendanceDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(attendanceDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // Check if attendance already exists for this student on this date
    const existingAttendance = await Attendance.findOne({
      studentId,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    if (existingAttendance) {
      // Update existing record
      existingAttendance.status = status;
      existingAttendance.markedBy = req.user?.email || 'Admin';
      existingAttendance.markedAt = new Date();

      if (remarks) {
        existingAttendance.remarks = remarks;
      }

      await existingAttendance.save();

      sendSuccess(res, existingAttendance, 'Attendance updated successfully');
    } else {
      // Create new record
      const attendanceData: any = {
        studentId,
        studentName: studentName || 'Unknown',
        class: className,
        date: startOfDay, // Store at start of day for consistency
        status,
        markedBy: req.user?.email || 'Admin',
      };

      // Add optional fields
      if (stream) attendanceData.stream = stream;
      if (section) attendanceData.section = section;
      if (remarks) attendanceData.remarks = remarks;

      const attendance = await Attendance.create(attendanceData);

      sendSuccess(res, attendance, 'Attendance marked successfully', 201);
    }
  });

  /**
   * Update existing attendance
   */
  updateAttendance = catchAsync(async (req: AuthRequest, res: Response) => {
    const { status, remarks } = req.body;

    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      throw new NotFoundError('Attendance record not found');
    }

    // Update fields
    if (status) attendance.status = status;
    if (remarks !== undefined) attendance.remarks = remarks;
    attendance.markedBy = req.user?.email || 'Admin';
    attendance.markedAt = new Date();

    await attendance.save();

    sendSuccess(res, attendance, 'Attendance updated successfully');
  });

  /**
   * Delete attendance record
   */
  deleteAttendance = catchAsync(async (req: AuthRequest, res: Response) => {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);

    if (!attendance) {
      throw new NotFoundError('Attendance record not found');
    }

    sendSuccess(res, null, 'Attendance deleted successfully');
  });

  /**
   * Get attendance summary for a student
   */
  getAttendanceSummary = catchAsync(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    const { month, year } = req.query;

    const startDate = new Date(`${year}-${month}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const records = await Attendance.find({
      studentId,
      date: { $gte: startDate, $lt: endDate },
    });

    const summary = {
      studentId,
      totalDays: records.length,
      presentDays: records.filter((r) => r.status === 'present').length,
      absentDays: records.filter((r) => r.status === 'absent').length,
      lateDays: records.filter((r) => r.status === 'late').length,
      leaveDays: records.filter((r) => r.status === 'leave').length,
      attendancePercentage: 0,
      month: `${month}/${year}`,
    };

    summary.attendancePercentage =
      summary.totalDays > 0 ? (summary.presentDays / summary.totalDays) * 100 : 0;

    sendSuccess(res, summary, 'Attendance summary retrieved successfully');
  });
}

export default new AttendanceController();
