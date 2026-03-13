import { Response } from 'express';
import { AuthRequest } from '../types';
import ExamSchedule from '../models/ExamSchedule.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadDir = 'uploads/exam-schedules';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'schedule-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  },
});

class ExamController {
  upload = upload;

  getAllExamSchedules = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.class) filter.class = req.query.class;
    if (req.query.examType) filter.examType = req.query.examType;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.stream) filter.stream = req.query.stream;

    const schedules = await ExamSchedule.find(filter).skip(skip).limit(limit).sort({ date: 1, startTime: 1 });
    const total = await ExamSchedule.countDocuments(filter);

    sendPaginatedResponse(
      res,
      schedules,
      page,
      limit,
      total,
      'Exam schedules retrieved successfully'
    );
  });

  getExamScheduleById = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ExamSchedule.findById(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Exam schedule not found');
    }
    sendSuccess(res, schedule, 'Exam schedule retrieved successfully');
  });

  createExamSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    let scheduleImage = req.body.scheduleImage;

    // If file was uploaded
    if (req.file) {
      // Upload to Cloudinary if configured
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'exam-schedules',
            resource_type: 'auto',
          });
          scheduleImage = result.secure_url;
          // Delete local file after upload
          fs.unlinkSync(req.file.path);
        } catch (error) {
          console.error('Cloudinary upload error:', error);
          // Use local file path if Cloudinary fails
          scheduleImage = `/uploads/exam-schedules/${req.file.filename}`;
        }
      } else {
        // Use local file path
        scheduleImage = `/uploads/exam-schedules/${req.file.filename}`;
      }
    }

    const schedule = await ExamSchedule.create({
      ...req.body,
      scheduleImage,
    });
    sendSuccess(res, schedule, 'Exam schedule created successfully', 201);
  });

  updateExamSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    let updateData = { ...req.body };

    // If new file was uploaded
    if (req.file) {
      // Upload to Cloudinary if configured
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'exam-schedules',
            resource_type: 'auto',
          });
          updateData.scheduleImage = result.secure_url;
          fs.unlinkSync(req.file.path);
        } catch (error) {
          console.error('Cloudinary upload error:', error);
          updateData.scheduleImage = `/uploads/exam-schedules/${req.file.filename}`;
        }
      } else {
        updateData.scheduleImage = `/uploads/exam-schedules/${req.file.filename}`;
      }
    }

    const schedule = await ExamSchedule.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!schedule) {
      throw new NotFoundError('Exam schedule not found');
    }
    sendSuccess(res, schedule, 'Exam schedule updated successfully');
  });

  deleteExamSchedule = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ExamSchedule.findByIdAndDelete(req.params.id);
    if (!schedule) {
      throw new NotFoundError('Exam schedule not found');
    }
    sendSuccess(res, null, 'Exam schedule deleted successfully');
  });


  // Get schedules by stream
  getSchedulesByStream = catchAsync(async (req: AuthRequest, res: Response) => {
    const { stream } = req.params;
    const { examType, academicYear } = req.query;

    const filter: any = { stream };
    if (examType) filter.examType = examType;
    if (academicYear) filter.academicYear = academicYear;

    const schedules = await ExamSchedule.find(filter).sort({ date: 1, startTime: 1 });

    sendSuccess(res, schedules, `Exam schedules for ${stream} stream retrieved successfully`);
  });

  // Delete multiple schedules
  bulkDeleteSchedules = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({
        success: false,
        message: 'IDs array is required and must not be empty',
      });
      return;
    }

    const result = await ExamSchedule.deleteMany({ _id: { $in: ids } });

    sendSuccess(res, { deletedCount: result.deletedCount }, `Successfully deleted ${result.deletedCount} exam schedules`);
  });
}

export default new ExamController();
