import { Response } from 'express';
import { AuthRequest } from '../types';
import ExamSchedule from '../models/ExamSchedule.model.NEW';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';

// Configure multer for file uploads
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

export const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and PDF files are allowed'));
    }
  },
});

class ExamScheduleController {
  // Get all schedules with filters
  getAll = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = { isPublished: true };
    
    if (req.query.stream) filter.stream = req.query.stream;
    if (req.query.examType) filter.examType = req.query.examType;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;

    const schedules = await ExamSchedule.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await ExamSchedule.countDocuments(filter);

    sendPaginatedResponse(res, schedules, page, limit, total, 'Schedules retrieved successfully');
  });

  // Get single schedule
  getById = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ExamSchedule.findById(req.params.id);
    
    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    sendSuccess(res, schedule, 'Schedule retrieved successfully');
  });

  // Create schedule (with image upload)
  create = catchAsync(async (req: AuthRequest, res: Response) => {
    let scheduleImageUrl = '';

    // Handle file upload
    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'exam-schedules',
            resource_type: 'auto',
          });
          scheduleImageUrl = result.secure_url;
          fs.unlinkSync(req.file.path); // Delete local file
        } catch (error) {
          console.error('Cloudinary upload error:', error);
          scheduleImageUrl = `/uploads/exam-schedules/${req.file.filename}`;
        }
      } else {
        scheduleImageUrl = `/uploads/exam-schedules/${req.file.filename}`;
      }
    } else {
      return res.status(400).json({
        success: false,
        message: 'Schedule image/PDF is required',
      });
    }

    // Create schedule
    const schedule = await ExamSchedule.create({
      title: req.body.title,
      examType: req.body.examType,
      stream: req.body.stream,
      classFrom: parseInt(req.body.classFrom),
      classTo: parseInt(req.body.classTo),
      academicYear: req.body.academicYear,
      scheduleImage: scheduleImageUrl,
      description: req.body.description || '',
      isPublished: req.body.isPublished !== 'false',
    });

    sendSuccess(res, schedule, 'Schedule created successfully', 201);
  });

  // Update schedule
  update = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ExamSchedule.findById(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    // Handle new file upload
    if (req.file) {
      let scheduleImageUrl = '';
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        try {
          const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'exam-schedules',
            resource_type: 'auto',
          });
          scheduleImageUrl = result.secure_url;
          fs.unlinkSync(req.file.path);
        } catch (error) {
          console.error('Cloudinary upload error:', error);
          scheduleImageUrl = `/uploads/exam-schedules/${req.file.filename}`;
        }
      } else {
        scheduleImageUrl = `/uploads/exam-schedules/${req.file.filename}`;
      }
      req.body.scheduleImage = scheduleImageUrl;
    }

    // Update fields
    if (req.body.title) schedule.title = req.body.title;
    if (req.body.examType) schedule.examType = req.body.examType;
    if (req.body.stream) schedule.stream = req.body.stream;
    if (req.body.classFrom) schedule.classFrom = parseInt(req.body.classFrom);
    if (req.body.classTo) schedule.classTo = parseInt(req.body.classTo);
    if (req.body.academicYear) schedule.academicYear = req.body.academicYear;
    if (req.body.scheduleImage) schedule.scheduleImage = req.body.scheduleImage;
    if (req.body.description !== undefined) schedule.description = req.body.description;
    if (req.body.isPublished !== undefined) schedule.isPublished = req.body.isPublished !== 'false';

    await schedule.save();

    sendSuccess(res, schedule, 'Schedule updated successfully');
  });

  // Delete schedule
  delete = catchAsync(async (req: AuthRequest, res: Response) => {
    const schedule = await ExamSchedule.findByIdAndDelete(req.params.id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found',
      });
    }

    sendSuccess(res, null, 'Schedule deleted successfully');
  });
}

export default new ExamScheduleController();
