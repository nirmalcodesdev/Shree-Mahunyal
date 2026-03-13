import mongoose, { Schema, Document } from 'mongoose';

// Enhanced subject interface with theory/practical breakdown
interface ISubject {
  name: string;
  code?: string; // Subject code (e.g., ENG-101, MATH-201)
  fullMarks: number;
  passMarks: number;
  obtainedMarks: number;
  
  // Grading status
  isGraded?: boolean; // false for NG (No Grade) subjects like Art, PE, Music
  isAbsent?: boolean; // true if student was absent for this subject
  
  // Theory/Practical breakdown (optional)
  theoryFullMarks?: number;
  theoryPassMarks?: number;
  theoryObtainedMarks?: number;
  practicalFullMarks?: number;
  practicalPassMarks?: number;
  practicalObtainedMarks?: number;
  
  // Internal/External breakdown (optional)
  internalFullMarks?: number;
  internalObtainedMarks?: number;
  externalFullMarks?: number;
  externalObtainedMarks?: number;
  
  // Calculated fields
  percentage: number;
  grade: string;
  gradePoint: number;
  remarks: string;
  passed: boolean;
  
  // Credit hours (for higher classes)
  creditHours?: number;
}

export interface IResult extends Document {
  studentId: string;
  studentName: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  rollNumber?: string;
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test' | 'Mid Term' | 'Pre-Board';
  academicYear: string;
  subjects: ISubject[];
  
  // Calculated totals
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  gpa: number;
  cgpa?: number; // Cumulative GPA (if applicable)
  
  // Grade information
  overallGrade: string;
  overallGradePoint: number;
  
  // Pass/Fail status
  passed: boolean;
  failedSubjects: number;
  
  // Ranking
  rank?: number;
  totalStudents?: number;
  
  // Remarks and comments
  remarks: string;
  teacherComments?: string;
  principalComments?: string;
  
  // Attendance
  totalWorkingDays?: number;
  daysPresent?: number;
  attendancePercentage?: number;
  
  // Publication status
  isPublished: boolean;
  publishedAt?: Date;
  publishedBy?: string;
  
  // Grading system used
  gradingSystem?: 'nepal' | 'university' | 'custom';
}

const subjectSchema = new Schema<ISubject>(
  {
    name: { type: String, required: true },
    code: { type: String },
    fullMarks: { type: Number, required: true },
    passMarks: { type: Number, required: true },
    obtainedMarks: { type: Number, required: true },
    
    // Grading status
    isGraded: { type: Boolean, default: true }, // false for NG subjects
    isAbsent: { type: Boolean, default: false }, // true if student was absent
    
    // Theory/Practical breakdown
    theoryFullMarks: { type: Number },
    theoryPassMarks: { type: Number },
    theoryObtainedMarks: { type: Number },
    practicalFullMarks: { type: Number },
    practicalPassMarks: { type: Number },
    practicalObtainedMarks: { type: Number },
    
    // Internal/External breakdown
    internalFullMarks: { type: Number },
    internalObtainedMarks: { type: Number },
    externalFullMarks: { type: Number },
    externalObtainedMarks: { type: Number },
    
    // Calculated fields
    percentage: { type: Number, required: true },
    grade: { type: String, required: true },
    gradePoint: { type: Number, required: true },
    remarks: { type: String, required: true },
    passed: { type: Boolean, required: true },
    
    // Credit hours
    creditHours: { type: Number, default: 0 },
  },
  { _id: false }
);

const resultSchema = new Schema<IResult>(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      ref: 'Student',
      index: true,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
      index: true,
    },
    stream: {
      type: String,
      enum: ['General', 'Technical'],
      required: function(this: any) {
        return ['9', '10', '11', '12'].includes(this.class);
      },
    },
    section: {
      type: String,
    },
    rollNumber: {
      type: String,
    },
    examType: {
      type: String,
      enum: ['First Term', 'Second Term', 'Final', 'Unit Test', 'Mid Term', 'Pre-Board'],
      required: true,
      index: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      index: true,
    },
    subjects: {
      type: [subjectSchema],
      required: true,
      validate: {
        validator: function(subjects: ISubject[]) {
          return subjects.length > 0;
        },
        message: 'At least one subject is required',
      },
    },
    
    // Calculated totals
    totalMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    obtainedMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    gpa: {
      type: Number,
      required: true,
      min: 0,
      max: 4.0,
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 4.0,
    },
    
    // Grade information
    overallGrade: {
      type: String,
      required: true,
    },
    overallGradePoint: {
      type: Number,
      required: true,
      min: 0,
      max: 4.0,
    },
    
    // Pass/Fail status
    passed: {
      type: Boolean,
      required: true,
      default: false,
    },
    failedSubjects: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    
    // Ranking
    rank: {
      type: Number,
      min: 1,
    },
    totalStudents: {
      type: Number,
      min: 0,
    },
    
    // Remarks and comments
    remarks: {
      type: String,
      required: true,
    },
    teacherComments: {
      type: String,
      maxlength: 500,
    },
    principalComments: {
      type: String,
      maxlength: 500,
    },
    
    // Attendance
    totalWorkingDays: {
      type: Number,
      min: 0,
    },
    daysPresent: {
      type: Number,
      min: 0,
    },
    attendancePercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    
    // Publication status
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
    },
    publishedBy: {
      type: String,
    },
    
    // Grading system
    gradingSystem: {
      type: String,
      enum: ['nepal', 'university', 'custom'],
      default: 'nepal',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
resultSchema.index({ studentId: 1, examType: 1, academicYear: 1 }, { unique: true });
resultSchema.index({ class: 1, stream: 1, section: 1, examType: 1, academicYear: 1 });
resultSchema.index({ isPublished: 1, class: 1, examType: 1 });
resultSchema.index({ academicYear: 1, class: 1, section: 1 });

// Pre-save middleware to validate data consistency
resultSchema.pre('save', function(next) {
  // Validate obtained marks don't exceed full marks
  const invalidSubject = this.subjects.find(s => s.obtainedMarks > s.fullMarks);
  if (invalidSubject) {
    return next(new Error(`Obtained marks cannot exceed full marks for subject: ${invalidSubject.name}`));
  }
  
  // Validate theory + practical = total (if specified)
  const invalidTheoryPractical = this.subjects.find(s => {
    if (s.theoryFullMarks && s.practicalFullMarks) {
      return (s.theoryFullMarks + s.practicalFullMarks) !== s.fullMarks;
    }
    return false;
  });
  
  if (invalidTheoryPractical) {
    return next(new Error(`Theory + Practical marks must equal full marks for: ${invalidTheoryPractical.name}`));
  }
  
  next();
});

export default mongoose.model<IResult>('Result', resultSchema);
