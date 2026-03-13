import { Response } from 'express';
import { AuthRequest } from '../types';
import Teacher from '../models/Teacher.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class TeacherController {
  getAllTeachers = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.status) filter.status = req.query.status;

    const teachers = await Teacher.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await Teacher.countDocuments(filter);

    sendPaginatedResponse(res, teachers, page, limit, total, 'Teachers retrieved successfully');
  });

  getTeacherById = catchAsync(async (req: AuthRequest, res: Response) => {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }
    sendSuccess(res, teacher, 'Teacher retrieved successfully');
  });

  createTeacher = catchAsync(async (req: AuthRequest, res: Response) => {
    const teacher = await Teacher.create(req.body);
    sendSuccess(res, teacher, 'Teacher created successfully', 201);
  });

  updateTeacher = catchAsync(async (req: AuthRequest, res: Response) => {
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }
    sendSuccess(res, teacher, 'Teacher updated successfully');
  });

  deleteTeacher = catchAsync(async (req: AuthRequest, res: Response) => {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) {
      throw new NotFoundError('Teacher not found');
    }
    sendSuccess(res, null, 'Teacher deleted successfully');
  });
}

export default new TeacherController();
