import { Response } from 'express';
import { AuthRequest } from '../types';
import Result from '../models/Result.model';
import catchAsync from '../utils/catchAsync';
import { sendSuccess, sendPaginatedResponse } from '../utils/response';
import { getPaginationParams, getSkipValue } from '../utils/pagination';
import { NotFoundError } from '../types';
import {
  calculateCompleteResult,
  calculateRanks,
  validateMarks,
  NEPAL_GRADING_SYSTEM,
  UNIVERSITY_GRADING_SYSTEM,
  SubjectMarks,
} from '../utils/grading';

class ResultController {
  getAllResults = catchAsync(async (req: AuthRequest, res: Response) => {
    const { page, limit } = getPaginationParams(req.query);
    const skip = getSkipValue(page, limit);

    const filter: any = {};

    if (req.query.studentId) filter.studentId = { $regex: `^${req.query.studentId}$`, $options: 'i' };
    if (req.query.class) filter.class = req.query.class;
    if (req.query.examType) filter.examType = req.query.examType;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.isPublished !== undefined) filter.isPublished = req.query.isPublished === 'true';


    const results = await Result.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 });
    console.log(results)
    const total = await Result.countDocuments(filter);

    sendPaginatedResponse(res, results, page, limit, total, 'Results retrieved successfully');
  });

  getResultById = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await Result.findById(req.params.id);
    if (!result) {
      throw new NotFoundError('Result not found');
    }
    sendSuccess(res, result, 'Result retrieved successfully');
  });

  createResult = catchAsync(async (req: AuthRequest, res: Response) => {
    const { subjects: inputSubjects, studentId, studentName, class: className, stream, section, examType, academicYear, rollNumber, gradingSystem, teacherComments, principalComments, totalWorkingDays, daysPresent } = req.body;

    // Validate input subjects
    if (!inputSubjects || !Array.isArray(inputSubjects) || inputSubjects.length === 0) {
      throw new Error('At least one subject is required');
    }

    // Validate marks for each subject
    for (const subject of inputSubjects) {
      const validation = validateMarks(subject.obtainedMarks, subject.fullMarks, subject.passMarks);
      if (!validation.valid) {
        throw new Error(`${subject.name}: ${validation.error}`);
      }
    }

    // Determine grading system
    const selectedGradingSystem = gradingSystem === 'university' ? UNIVERSITY_GRADING_SYSTEM : NEPAL_GRADING_SYSTEM;

    // Prepare subjects for calculation
    const subjectMarks: SubjectMarks[] = inputSubjects.map((s: any) => ({
      name: s.name,
      fullMarks: s.fullMarks,
      passMarks: s.passMarks,
      obtainedMarks: s.obtainedMarks,
      isGraded: s.isGraded !== undefined ? s.isGraded : true,
      isAbsent: s.isAbsent || false,
      theoryMarks: s.theoryObtainedMarks,
      practicalMarks: s.practicalObtainedMarks,
      theoryFullMarks: s.theoryFullMarks,
      practicalFullMarks: s.practicalFullMarks,
    }));

    // Automatically calculate all results (use simple GPA for school level)
    const calculated = calculateCompleteResult(subjectMarks, selectedGradingSystem, true);

    // Map calculated subjects back with additional fields
    const enrichedSubjects = calculated.subjects.map((calcSubject, index) => {
      const inputSubject = inputSubjects[index];
      return {
        ...calcSubject,
        code: inputSubject.code,
        theoryFullMarks: inputSubject.theoryFullMarks,
        theoryPassMarks: inputSubject.theoryPassMarks,
        theoryObtainedMarks: inputSubject.theoryObtainedMarks,
        practicalFullMarks: inputSubject.practicalFullMarks,
        practicalPassMarks: inputSubject.practicalPassMarks,
        practicalObtainedMarks: inputSubject.practicalObtainedMarks,
        internalFullMarks: inputSubject.internalFullMarks,
        internalObtainedMarks: inputSubject.internalObtainedMarks,
        externalFullMarks: inputSubject.externalFullMarks,
        externalObtainedMarks: inputSubject.externalObtainedMarks,
        creditHours: inputSubject.creditHours || 0,
      };
    });

    // Calculate attendance percentage if provided
    let attendancePercentage;
    if (totalWorkingDays && daysPresent !== undefined) {
      attendancePercentage = (daysPresent / totalWorkingDays) * 100;
    }

    // Create result document with calculated values
    const resultData = {
      studentId,
      studentName,
      class: className,
      stream,
      section,
      rollNumber,
      examType,
      academicYear,
      subjects: enrichedSubjects,
      totalMarks: calculated.totalMarks,
      obtainedMarks: calculated.totalObtainedMarks,
      percentage: calculated.overallPercentage,
      gpa: calculated.gpa,
      overallGrade: calculated.overallGrade,
      overallGradePoint: calculated.overallGradePoint,
      passed: calculated.passed,
      failedSubjects: calculated.failedSubjects,
      remarks: calculated.remarks,
      teacherComments,
      principalComments,
      totalWorkingDays,
      daysPresent,
      attendancePercentage,
      gradingSystem: gradingSystem || 'nepal',
      isPublished: req.body.isPublished || false,
    };

    const result = await Result.create(resultData);

    // If published, calculate ranks for the class
    if (result.isPublished) {
      await this.recalculateRanks(className, stream, section, examType, academicYear);
    }

    sendSuccess(res, result, 'Result created successfully. All calculations done automatically.', 201);
  });

  updateResult = catchAsync(async (req: AuthRequest, res: Response) => {
    const existingResult = await Result.findById(req.params.id);
    if (!existingResult) {
      throw new NotFoundError('Result not found');
    }

    const { subjects: inputSubjects, gradingSystem } = req.body;

    // If subjects are being updated, recalculate everything
    if (inputSubjects && Array.isArray(inputSubjects)) {
      // Validate marks
      for (const subject of inputSubjects) {
        const validation = validateMarks(subject.obtainedMarks, subject.fullMarks, subject.passMarks);
        if (!validation.valid) {
          throw new Error(`${subject.name}: ${validation.error}`);
        }
      }

      // Determine grading system
      const selectedGradingSystem = (gradingSystem || existingResult.gradingSystem) === 'university'
        ? UNIVERSITY_GRADING_SYSTEM
        : NEPAL_GRADING_SYSTEM;

      // Prepare subjects for calculation
      const subjectMarks: SubjectMarks[] = inputSubjects.map((s: any) => ({
        name: s.name,
        fullMarks: s.fullMarks,
        passMarks: s.passMarks,
        obtainedMarks: s.obtainedMarks,
        isGraded: s.isGraded !== undefined ? s.isGraded : true,
        isAbsent: s.isAbsent || false,
        theoryMarks: s.theoryObtainedMarks,
        practicalMarks: s.practicalObtainedMarks,
        theoryFullMarks: s.theoryFullMarks,
        practicalFullMarks: s.practicalFullMarks,
      }));

      // Recalculate (use simple GPA for school level)
      const calculated = calculateCompleteResult(subjectMarks, selectedGradingSystem, true);

      // Enrich subjects with additional fields
      const enrichedSubjects = calculated.subjects.map((calcSubject, index) => {
        const inputSubject = inputSubjects[index];

        // Validate theory + practical = total if both specified
        if (inputSubject.theoryObtainedMarks && inputSubject.practicalObtainedMarks) {
          const theoryPracticalSum = (inputSubject.theoryObtainedMarks || 0) + (inputSubject.practicalObtainedMarks || 0);
          if (Math.abs(theoryPracticalSum - inputSubject.obtainedMarks) > 0.01) {
            throw new Error(`${inputSubject.name}: Theory + Practical marks (${theoryPracticalSum}) must equal obtained marks (${inputSubject.obtainedMarks})`);
          }
        }

        return {
          ...calcSubject,
          code: inputSubject.code,
          theoryFullMarks: inputSubject.theoryFullMarks,
          theoryPassMarks: inputSubject.theoryPassMarks,
          theoryObtainedMarks: inputSubject.theoryObtainedMarks,
          practicalFullMarks: inputSubject.practicalFullMarks,
          practicalPassMarks: inputSubject.practicalPassMarks,
          practicalObtainedMarks: inputSubject.practicalObtainedMarks,
          internalFullMarks: inputSubject.internalFullMarks,
          internalObtainedMarks: inputSubject.internalObtainedMarks,
          externalFullMarks: inputSubject.externalFullMarks,
          externalObtainedMarks: inputSubject.externalObtainedMarks,
          creditHours: inputSubject.creditHours || 0,
        };
      });

      // Update calculated fields
      req.body.subjects = enrichedSubjects;
      req.body.totalMarks = calculated.totalMarks;
      req.body.obtainedMarks = calculated.totalObtainedMarks;
      req.body.percentage = calculated.overallPercentage;
      req.body.gpa = calculated.gpa;
      req.body.overallGrade = calculated.overallGrade;
      req.body.overallGradePoint = calculated.overallGradePoint;
      req.body.passed = calculated.passed;
      req.body.failedSubjects = calculated.failedSubjects;
      req.body.remarks = calculated.remarks;
    }

    // Calculate attendance if provided
    if (req.body.totalWorkingDays && req.body.daysPresent !== undefined) {
      req.body.attendancePercentage = (req.body.daysPresent / req.body.totalWorkingDays) * 100;
    }

    const result = await Result.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Recalculate ranks if result is published
    if (result!.isPublished) {
      await this.recalculateRanks(
        result!.class,
        result!.stream,
        result!.section,
        result!.examType,
        result!.academicYear
      );
    }

    sendSuccess(res, result, 'Result updated successfully with automatic calculations');
  });

  deleteResult = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) {
      throw new NotFoundError('Result not found');
    }
    sendSuccess(res, null, 'Result deleted successfully');
  });

  publishResult = catchAsync(async (req: AuthRequest, res: Response) => {
    const result = await Result.findByIdAndUpdate(
      req.params.id,
      {
        isPublished: true,
        publishedAt: new Date(),
        publishedBy: req.user?.email || 'Admin'
      },
      { new: true }
    );
    if (!result) {
      throw new NotFoundError('Result not found');
    }

    // Recalculate ranks after publishing
    await this.recalculateRanks(result.class, result.stream, result.section, result.examType, result.academicYear);

    sendSuccess(res, result, 'Result published successfully');
  });

  // Bulk publish results for a class
  bulkPublishResults = catchAsync(async (req: AuthRequest, res: Response) => {
    const { class: className, stream, section, examType, academicYear } = req.body;

    const filter: any = { class: className, examType, academicYear, isPublished: false };
    if (stream) filter.stream = stream;
    if (section) filter.section = section;

    const updateData = {
      isPublished: true,
      publishedAt: new Date(),
      publishedBy: req.user?.email || 'Admin',
    };

    const result = await Result.updateMany(filter, updateData);

    // Recalculate ranks
    await this.recalculateRanks(className, stream, section, examType, academicYear);

    sendSuccess(res, { count: result.modifiedCount }, `${result.modifiedCount} results published successfully`);
  });

  // Get class-wise statistics
  getClassStatistics = catchAsync(async (req: AuthRequest, res: Response) => {
    const { class: className, stream, section, examType, academicYear } = req.query;

    const filter: any = { class: className, examType, academicYear, isPublished: true };
    if (stream) filter.stream = stream;
    if (section) filter.section = section;

    const results = await Result.find(filter);

    if (results.length === 0) {
      sendSuccess(res, null, 'No published results found');
      return;
    }

    // Calculate statistics
    const totalStudents = results.length;
    const passedStudents = results.filter(r => r.passed).length;
    const failedStudents = totalStudents - passedStudents;
    const passPercentage = (passedStudents / totalStudents) * 100;

    const avgGPA = results.reduce((sum, r) => sum + r.gpa, 0) / totalStudents;
    const avgPercentage = results.reduce((sum, r) => sum + r.percentage, 0) / totalStudents;

    const highestGPA = Math.max(...results.map(r => r.gpa));
    const lowestGPA = Math.min(...results.map(r => r.gpa));

    const toppers = results
      .filter(r => r.passed)
      .sort((a, b) => b.gpa - a.gpa || b.percentage - a.percentage)
      .slice(0, 3);

    // Grade distribution
    const gradeDistribution: { [key: string]: number } = {};
    results.forEach(r => {
      gradeDistribution[r.overallGrade] = (gradeDistribution[r.overallGrade] || 0) + 1;
    });

    const statistics = {
      totalStudents,
      passedStudents,
      failedStudents,
      passPercentage: Math.round(passPercentage * 100) / 100,
      avgGPA: Math.round(avgGPA * 100) / 100,
      avgPercentage: Math.round(avgPercentage * 100) / 100,
      highestGPA,
      lowestGPA,
      toppers: toppers.map(t => ({
        studentId: t.studentId,
        studentName: t.studentName,
        gpa: t.gpa,
        percentage: t.percentage,
        rank: t.rank,
      })),
      gradeDistribution,
    };

    sendSuccess(res, statistics, 'Statistics retrieved successfully');
  });

  // Helper method to recalculate ranks for a class
  private async recalculateRanks(
    className: string,
    stream?: string,
    section?: string,
    examType?: string,
    academicYear?: string
  ) {
    const filter: any = { class: className, isPublished: true };
    if (stream) filter.stream = stream;
    if (section) filter.section = section;
    if (examType) filter.examType = examType;
    if (academicYear) filter.academicYear = academicYear;

    const results = await Result.find(filter);

    if (results.length === 0) return;

    // Calculate ranks
    const ranksMap = calculateRanks(
      results.map(r => ({
        id: r._id.toString(),
        gpa: r.gpa,
        percentage: r.percentage,
      }))
    );

    // Update ranks and total students
    const bulkOps = results.map(result => ({
      updateOne: {
        filter: { _id: result._id },
        update: {
          rank: ranksMap.get(result._id.toString()),
          totalStudents: results.length
        },
      },
    }));

    await Result.bulkWrite(bulkOps);
  }
}

export default new ResultController();
