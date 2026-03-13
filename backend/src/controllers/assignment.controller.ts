import { Response } from 'express';
import { AuthRequest } from '../types';
import Assignment from '../models/Assignment.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';

class AssignmentController {
  getAllAssignments = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};
    if (req.query.class) filter.class = req.query.class;
    if (req.query.section) filter.section = req.query.section;
    if (req.query.subject) filter.subject = req.query.subject;
    if (req.query.teacherId) filter.teacherId = req.query.teacherId;
    if (req.query.status) filter.status = req.query.status;

    const assignments = await Assignment.find(filter).skip(skip).limit(limit).sort({ dueDate: 1 });
    const total = await Assignment.countDocuments(filter);

    sendPaginatedResponse(
      res,
      assignments,
      page,
      limit,
      total,
      'Assignments retrieved successfully'
    );
  });

  getAssignmentById = catchAsync(async (req: AuthRequest, res: Response) => {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }
    sendSuccess(res, assignment, 'Assignment retrieved successfully');
  });

  createAssignment = catchAsync(async (req: AuthRequest, res: Response) => {
    const assignment = await Assignment.create(req.body);
    sendSuccess(res, assignment, 'Assignment created successfully', 201);
  });

  updateAssignment = catchAsync(async (req: AuthRequest, res: Response) => {
    const assignment = await Assignment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }
    sendSuccess(res, assignment, 'Assignment updated successfully');
  });

  deleteAssignment = catchAsync(async (req: AuthRequest, res: Response) => {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);
    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }
    sendSuccess(res, null, 'Assignment deleted successfully');
  });
}

export default new AssignmentController();
