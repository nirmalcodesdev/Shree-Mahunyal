/**
 * Production-Level Grading and Result Calculation System
 * Supports multiple grading systems and automatic calculations
 */

// Grading System Configuration
export interface GradingRule {
  minPercentage: number;
  maxPercentage: number;
  grade: string;
  gradePoint: number;
  remarks: string;
}

// Nepal Education Board Grading System (Standard for Classes 1-12)
export const NEPAL_GRADING_SYSTEM: GradingRule[] = [
  { minPercentage: 90, maxPercentage: 100, grade: 'A+', gradePoint: 4.0, remarks: 'Outstanding' },
  { minPercentage: 80, maxPercentage: 89.99, grade: 'A', gradePoint: 3.6, remarks: 'Excellent' },
  { minPercentage: 70, maxPercentage: 79.99, grade: 'B+', gradePoint: 3.2, remarks: 'Very Good' },
  { minPercentage: 60, maxPercentage: 69.99, grade: 'B', gradePoint: 2.8, remarks: 'Good' },
  { minPercentage: 50, maxPercentage: 59.99, grade: 'C+', gradePoint: 2.4, remarks: 'Satisfactory' },
  { minPercentage: 40, maxPercentage: 49.99, grade: 'C', gradePoint: 2.0, remarks: 'Acceptable' },
  { minPercentage: 30, maxPercentage: 39.99, grade: 'D+', gradePoint: 1.6, remarks: 'Partially Acceptable' },
  { minPercentage: 20, maxPercentage: 29.99, grade: 'D', gradePoint: 1.2, remarks: 'Insufficient' },
  { minPercentage: 0, maxPercentage: 19.99, grade: 'E', gradePoint: 0.8, remarks: 'Very Insufficient' },
];

// Alternative Grading System (Can be configured per institution)
export const UNIVERSITY_GRADING_SYSTEM: GradingRule[] = [
  { minPercentage: 85, maxPercentage: 100, grade: 'A+', gradePoint: 4.0, remarks: 'Distinction' },
  { minPercentage: 75, maxPercentage: 84.99, grade: 'A', gradePoint: 3.7, remarks: 'Excellent' },
  { minPercentage: 65, maxPercentage: 74.99, grade: 'B+', gradePoint: 3.3, remarks: 'Very Good' },
  { minPercentage: 55, maxPercentage: 64.99, grade: 'B', gradePoint: 3.0, remarks: 'Good' },
  { minPercentage: 45, maxPercentage: 54.99, grade: 'C+', gradePoint: 2.7, remarks: 'Above Average' },
  { minPercentage: 40, maxPercentage: 44.99, grade: 'C', gradePoint: 2.4, remarks: 'Average' },
  { minPercentage: 35, maxPercentage: 39.99, grade: 'D', gradePoint: 2.0, remarks: 'Pass' },
  { minPercentage: 0, maxPercentage: 34.99, grade: 'F', gradePoint: 0.0, remarks: 'Fail' },
];

/**
 * Calculate grade and grade point based on percentage
 */
export function calculateGrade(
  percentage: number,
  gradingSystem: GradingRule[] = NEPAL_GRADING_SYSTEM
): { grade: string; gradePoint: number; remarks: string } {
  // Ensure percentage is within valid range
  const validPercentage = Math.max(0, Math.min(100, percentage));

  // Find matching grade
  const gradeRule = gradingSystem.find(
    (rule) => validPercentage >= rule.minPercentage && validPercentage <= rule.maxPercentage
  );

  if (!gradeRule) {
    // Fallback to fail grade
    return { grade: 'F', gradePoint: 0.0, remarks: 'Fail' };
  }

  return {
    grade: gradeRule.grade,
    gradePoint: gradeRule.gradePoint,
    remarks: gradeRule.remarks,
  };
}

/**
 * Calculate percentage from marks
 */
export function calculatePercentage(obtainedMarks: number, fullMarks: number): number {
  if (fullMarks === 0) return 0;
  const percentage = (obtainedMarks / fullMarks) * 100;
  return Math.round(percentage * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate GPA from subject grade points
 * Uses weighted average based on credit hours or full marks (for university)
 * OR simple average (for school level - recommended for Classes 1-12)
 */
export function calculateGPA(
  subjects: Array<{ gradePoint: number; fullMarks: number; obtainedMarks: number; isGraded?: boolean }>,
  useSimpleAverage: boolean = true // true for school level, false for university
): number {
  // Filter out non-graded subjects (NG subjects)
  const gradedSubjects = subjects.filter(s => s.isGraded !== false);
  
  if (gradedSubjects.length === 0) return 0;

  if (useSimpleAverage) {
    // Simple average GPA for school level (Classes 1-12)
    // Formula: Sum of grade points / Number of subjects
    const totalGradePoints = gradedSubjects.reduce((sum, subject) => sum + subject.gradePoint, 0);
    const gpa = totalGradePoints / gradedSubjects.length;
    return Math.round(gpa * 100) / 100; // Round to 2 decimal places
  } else {
    // Weighted GPA based on full marks (for university/college level)
    const totalWeightedGP = gradedSubjects.reduce(
      (sum, subject) => sum + subject.gradePoint * subject.fullMarks,
      0
    );
    const totalMarks = gradedSubjects.reduce((sum, subject) => sum + subject.fullMarks, 0);

    if (totalMarks === 0) return 0;

    const gpa = totalWeightedGP / totalMarks;
    return Math.round(gpa * 100) / 100; // Round to 2 decimal places
  }
}

/**
 * Determine if student passed based on pass marks and overall criteria
 */
export function determinePassStatus(subjects: Array<{
  obtainedMarks: number;
  passMarks: number;
  fullMarks: number;
}>): {
  passed: boolean;
  failedSubjects: number;
  remarks: string;
} {
  let failedSubjects = 0;
  const failedSubjectNames: string[] = [];

  subjects.forEach((subject: any) => {
    if (subject.obtainedMarks < subject.passMarks) {
      failedSubjects++;
      failedSubjectNames.push(subject.name || 'Unknown');
    }
  });

  const passed = failedSubjects === 0;
  let remarks = '';

  if (passed) {
    remarks = 'Passed';
  } else if (failedSubjects === 1) {
    remarks = `Failed in ${failedSubjects} subject`;
  } else {
    remarks = `Failed in ${failedSubjects} subjects`;
  }

  return { passed, failedSubjects, remarks };
}

/**
 * Calculate overall result remarks based on GPA and pass status
 */
export function calculateResultRemarks(
  gpa: number,
  passed: boolean
): string {
  if (!passed) {
    return 'Failed';
  }

  if (gpa >= 3.6) {
    return 'Passed with Distinction';
  } else if (gpa >= 3.2) {
    return 'Passed with First Division';
  } else if (gpa >= 2.8) {
    return 'Passed with Second Division';
  } else if (gpa >= 2.0) {
    return 'Passed with Third Division';
  } else {
    return 'Passed';
  }
}

/**
 * Comprehensive result calculation
 */
export interface SubjectMarks {
  name: string;
  fullMarks: number;
  passMarks: number;
  obtainedMarks: number;
  isGraded?: boolean; // false for NG (No Grade) subjects
  isAbsent?: boolean; // true if student was absent
  theoryMarks?: number;
  practicalMarks?: number;
  theoryFullMarks?: number;
  practicalFullMarks?: number;
}

export interface CalculatedSubject extends SubjectMarks {
  percentage: number;
  grade: string;
  gradePoint: number;
  remarks: string;
  passed: boolean;
}

export interface CalculatedResult {
  subjects: CalculatedSubject[];
  totalMarks: number;
  totalObtainedMarks: number;
  overallPercentage: number;
  gpa: number;
  overallGrade: string;
  overallGradePoint: number;
  passed: boolean;
  failedSubjects: number;
  remarks: string;
}

/**
 * Main calculation function - Production-level automatic calculator
 * Now supports NG (No Grade) and AB (Absent) statuses
 */
export function calculateCompleteResult(
  subjectMarks: SubjectMarks[],
  gradingSystem: GradingRule[] = NEPAL_GRADING_SYSTEM,
  useSimpleGPA: boolean = true // true for school level (Classes 1-12)
): CalculatedResult {
  // Calculate for each subject
  const calculatedSubjects: CalculatedSubject[] = subjectMarks.map((subject) => {
    // Handle NG (No Grade) subjects
    if (subject.isGraded === false) {
      return {
        ...subject,
        percentage: 0,
        grade: 'NG',
        gradePoint: 0,
        remarks: 'Not Graded',
        passed: true, // NG subjects don't affect pass status
      };
    }

    // Handle AB (Absent) subjects
    if (subject.isAbsent === true) {
      return {
        ...subject,
        percentage: 0,
        grade: 'AB',
        gradePoint: 0,
        remarks: 'Absent',
        passed: false, // Absent means failed
      };
    }

    // Calculate percentage for this subject
    const percentage = calculatePercentage(subject.obtainedMarks, subject.fullMarks);

    // Get grade information
    const gradeInfo = calculateGrade(percentage, gradingSystem);

    // Check if passed this subject
    const passed = subject.obtainedMarks >= subject.passMarks;

    return {
      ...subject,
      percentage,
      grade: gradeInfo.grade,
      gradePoint: gradeInfo.gradePoint,
      remarks: passed ? gradeInfo.remarks : 'Failed',
      passed,
    };
  });

  // Calculate totals (including NG subjects for total marks)
  const totalMarks = calculatedSubjects.reduce((sum, s) => sum + s.fullMarks, 0);
  const totalObtainedMarks = calculatedSubjects.reduce((sum, s) => sum + s.obtainedMarks, 0);

  // Calculate overall percentage (including all subjects)
  const overallPercentage = calculatePercentage(totalObtainedMarks, totalMarks);

  // Calculate GPA (excluding NG subjects, using isGraded flag)
  const gpa = calculateGPA(calculatedSubjects, useSimpleGPA);

  // Calculate overall grade based on GPA (not percentage) for school level
  const overallGradeInfo = calculateGrade(gpa * 25, gradingSystem); // Convert GPA to percentage scale

  // Determine pass status (NG subjects don't count as failed)
  const passStatus = determinePassStatus(calculatedSubjects.filter(s => s.isGraded !== false));

  // Calculate final remarks
  const remarks = calculateResultRemarks(gpa, passStatus.passed);

  return {
    subjects: calculatedSubjects,
    totalMarks,
    totalObtainedMarks,
    overallPercentage,
    gpa,
    overallGrade: overallGradeInfo.grade,
    overallGradePoint: overallGradeInfo.gradePoint,
    passed: passStatus.passed,
    failedSubjects: passStatus.failedSubjects,
    remarks,
  };
}

/**
 * Calculate class rank based on results
 */
export function calculateRanks(results: Array<{ id: string; gpa: number; percentage: number }>): Map<string, number> {
  // Sort by GPA (primary) and percentage (secondary)
  const sorted = [...results].sort((a, b) => {
    if (b.gpa !== a.gpa) {
      return b.gpa - a.gpa;
    }
    return b.percentage - a.percentage;
  });

  // Assign ranks (handle ties)
  const ranks = new Map<string, number>();
  let currentRank = 1;
  
  sorted.forEach((result, index) => {
    if (index > 0) {
      const prev = sorted[index - 1];
      // If GPA and percentage are same, assign same rank
      if (result.gpa === prev.gpa && result.percentage === prev.percentage) {
        ranks.set(result.id, ranks.get(prev.id)!);
      } else {
        currentRank = index + 1;
        ranks.set(result.id, currentRank);
      }
    } else {
      ranks.set(result.id, 1);
    }
  });

  return ranks;
}

/**
 * Validate marks entry
 */
export function validateMarks(obtainedMarks: number, fullMarks: number, passMarks: number): {
  valid: boolean;
  error?: string;
} {
  if (obtainedMarks < 0) {
    return { valid: false, error: 'Obtained marks cannot be negative' };
  }

  if (obtainedMarks > fullMarks) {
    return { valid: false, error: 'Obtained marks cannot exceed full marks' };
  }

  if (passMarks > fullMarks) {
    return { valid: false, error: 'Pass marks cannot exceed full marks' };
  }

  if (passMarks < 0) {
    return { valid: false, error: 'Pass marks cannot be negative' };
  }

  return { valid: true };
}
