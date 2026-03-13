import { Response } from 'express';
import { AuthRequest } from '../types';
import studentService from '../services/student.service';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';

class StudentController {
  getAllStudents = catchAsync(async (req: AuthRequest, res: Response) => {
    console.log('🔵 [StudentController] getAllStudents called');
    console.log('🔵 [StudentController] req.user:', req.user);
    console.log('🔵 [StudentController] req.query:', req.query);
    
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filters = {
      studentId: req.query.studentId as string,
      class: req.query.class as string,
      stream: req.query.stream as string,
      section: req.query.section as string,
      status: req.query.status as string,
      search: req.query.search as string,
    };

    console.log('🔵 [StudentController] Extracted filters:', filters);
    console.log('🔵 [StudentController] Pagination - page:', page, 'limit:', limit, 'skip:', skip);

    const { students, total } = await studentService.getAllStudents(filters, skip, limit);

    console.log('🔵 [StudentController] Sending response - students count:', students.length, 'total:', total);

    sendPaginatedResponse(res, students, page, limit, total, 'Students retrieved successfully');
  });

  getStudentById = catchAsync(async (req: AuthRequest, res: Response) => {
    const student = await studentService.getStudentById(req.params.id);
    sendSuccess(res, student, 'Student retrieved successfully');
  });

  createStudent = catchAsync(async (req: AuthRequest, res: Response) => {
    const student = await studentService.createStudent(req.body);
    sendSuccess(res, student, 'Student created successfully', 201);
  });

  updateStudent = catchAsync(async (req: AuthRequest, res: Response) => {
    const student = await studentService.updateStudent(req.params.id, req.body);
    sendSuccess(res, student, 'Student updated successfully');
  });

  deleteStudent = catchAsync(async (req: AuthRequest, res: Response) => {
    await studentService.deleteStudent(req.params.id);
    sendSuccess(res, null, 'Student deleted successfully');
  });

  reassignRollNumbers = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const { class: className, section, stream } = req.body;
    
    if (!className) {
      res.status(400).json({
        success: false,
        message: 'Class is required'
      });
      return;
    }

    const result = await studentService.reassignRollNumbers(className, section, stream);
    sendSuccess(res, result, 'Roll numbers reassigned successfully');
  });

  registerAccount = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await studentService.registerStudentAccount(req.params.id);
    
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: result.message,
      });
      return;
    }

    sendSuccess(res, result, result.message);
  });
}

export default new StudentController();
