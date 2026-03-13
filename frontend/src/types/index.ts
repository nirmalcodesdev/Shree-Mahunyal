// User & Auth Types
export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  studentId?: string;
  class?: string;
  stream?: 'General' | 'Technical';
  section?: string;
  rollNumber?: number | string;
  phone?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  dateOfBirth?: string;
  enrollmentDate?: string;
  status: 'active' | 'inactive' | 'graduated';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Notice Types
export interface Notice {
  id: string;
  title: string;
  content: string;
  priority: 'urgent' | 'general';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  viewCount: number;
  isPublished: boolean;
  expiresAt?: string;
}

// Student Types
export interface Student {
  id: string;
  studentId?: string;
  name: string;
  email: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  rollNumber: number;
  phone: string;
  address: string;
  guardianName: string;
  guardianPhone: string;
  dateOfBirth: string;
  enrollmentDate: string;
  status: 'active' | 'inactive' | 'graduated';
  avatar?: string;
}

// Result Types - Enhanced Production-Level
export interface Subject {
  name: string;
  code?: string;
  fullMarks: number;
  passMarks: number;
  obtainedMarks: number;

  // Grading status
  isGraded?: boolean; // false for NG (No Grade) subjects like Art, PE, Music
  isAbsent?: boolean; // true if student was absent for this subject

  // Theory/Practical breakdown
  theoryFullMarks?: number;
  theoryPassMarks?: number;
  theoryObtainedMarks?: number;
  practicalFullMarks?: number;
  practicalPassMarks?: number;
  practicalObtainedMarks?: number;

  // Internal/External breakdown
  internalFullMarks?: number;
  internalObtainedMarks?: number;
  externalFullMarks?: number;
  externalObtainedMarks?: number;

  // Calculated fields (auto-calculated by backend)
  percentage: number;
  grade: string;
  gradePoint: number;
  remarks: string;
  passed: boolean;

  creditHours?: number;
}

export interface Result {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  rollNumber?: string;
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test' | 'Mid Term' | 'Pre-Board';
  academicYear: string;
  subjects: Subject[];

  // Calculated totals (auto-calculated by backend)
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  gpa: number;
  cgpa?: number;

  // Grade information (auto-calculated by backend)
  overallGrade: string;
  overallGradePoint: number;

  // Pass/Fail status (auto-calculated by backend)
  passed: boolean;
  failedSubjects: number;

  // Ranking (auto-calculated by backend when published)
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

  // Publication
  isPublished: boolean;
  publishedAt?: string;
  publishedBy?: string;

  gradingSystem?: 'nepal' | 'university' | 'custom';
  createdAt?: string;
  updatedAt?: string;
}

// Result Statistics
export interface ResultStatistics {
  totalStudents: number;
  passedStudents: number;
  failedStudents: number;
  passPercentage: number;
  avgGPA: number;
  avgPercentage: number;
  highestGPA: number;
  lowestGPA: number;
  toppers: Array<{
    studentId: string;
    studentName: string;
    gpa: number;
    percentage: number;
    rank?: number;
  }>;
  gradeDistribution: {
    [key: string]: number;
  };
}

// Library Types
export interface LibraryItem {
  id: string;
  title: string;
  author: string;
  subject: string;
  class: string;
  type: 'book' | 'notes' | 'paper' | 'reference';
  fileUrl: string;
  fileSize: string;
  thumbnailUrl?: string;
  downloads: number;
  uploadedAt: string;
  uploadedBy: string;
  description?: string;
}

// Admission Types
export interface AdmissionApplication {
  id: string;

  // Student Information
  applicantName: string;
  dateOfBirth: string;
  gender?: string;
  nationality?: string;

  // Contact Information
  email: string;
  phone: string;
  permanentAddress?: string;
  temporaryAddress?: string;
  address?: string; // For backward compatibility
  city?: string;
  district?: string;
  province?: string;

  // Guardian Information
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  guardianRelation?: string;
  guardianOccupation?: string;
  guardianAddress?: string;

  // Emergency Contact
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;

  // Academic Information
  applyingForClass: string;
  stream?: 'General' | 'Technical';
  previousSchool?: string;
  previousClass?: string;
  previousPercentage?: number;
  hasTransferCertificate?: boolean;

  // Additional Information
  medicalConditions?: string;
  specialNeeds?: string;
  extracurricularInterests?: string;

  // Application Status
  status: 'pending' | 'accepted' | 'rejected' | 'waitlisted';
  appliedAt?: string;
  createdAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  documents: string[];
  remarks?: string;
}

// Event Types
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'academic' | 'cultural' | 'sports' | 'holiday' | 'exam';
}

// UI State
export interface UIState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

// Analytics Types
export interface DashboardStats {
  totalStudents: number;
  activeNotices: number;
  totalDownloads: number;
  pendingAdmissions: number;
  totalClasses: number;
  totalTeachers: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details?: string;
}

// Gallery Types
export interface GalleryImage {
  id: string;
  title: string;
  url: string;
  type: 'image' | 'video';
  category: 'campus' | 'events' | 'sports' | 'cultural' | 'academic' | 'facilities';
  date: string;
  description?: string;
  thumbnailUrl?: string;
  duration?: number;
  groupId?: string;
  groupTitle?: string;
  orderInGroup?: number;
}

// Contact Types
export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'responded' | 'archived';
  response?: string;
  respondedBy?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactStats {
  total: number;
  byStatus: {
    new: number;
    read: number;
    responded: number;
    archived: number;
  };
}

// Faculty Types
export interface Faculty {
  id: string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  email: string;
  phone?: string;
  avatar?: string;
  subjects: string[];
}

// Download Resource Types
export interface DownloadResource {
  id: string;
  title: string;
  category: 'forms' | 'syllabus' | 'calendar' | 'guidelines' | 'reports';
  fileUrl: string;
  fileSize: string;
  uploadedAt: string;
  description?: string;
}

// Student Promotion Types
export interface PromotionRecord {
  id: string;
  studentId: string;
  studentName: string;
  fromClass: string;
  toClass: string;
  fromSection: string;
  toSection: string;
  academicYear: string;
  promotedAt: string;
  promotedBy: string;
  status: 'promoted' | 'retained' | 'graduated';
  remarks?: string;
}

// Fee Management Types
export interface FeeStructure {
  id: string;
  class: string;
  feeType: 'tuition' | 'admission' | 'examination' | 'library' | 'sports' | 'computer' | 'transport' | 'other';
  amount: number;
  dueDate?: string;
  academicYear: string;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  feeType: string;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  paymentDate?: string;
  dueDate: string;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  receiptNumber?: string;
  paymentMethod?: 'cash' | 'bank' | 'online';
  remarks?: string;
}

// Attendance Types
export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  stream?: 'General' | 'Technical';
  section?: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'leave';
  remarks?: string;
  markedBy: string;
  markedAt: string;
}

export interface AttendanceSummary {
  studentId: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  leaveDays: number;
  attendancePercentage: number;
  month?: string;
}


// Assignment/Homework Types
export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string;
  class: string;
  section?: string;
  teacherId: string;
  teacherName: string;
  assignedDate: string;
  dueDate: string;
  status: 'active' | 'completed' | 'overdue';
  attachments?: string[];
  maxMarks?: number;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt?: string;
  status: 'submitted' | 'pending' | 'late' | 'graded';
  marks?: number;
  feedback?: string;
  attachments?: string[];
}

// Exam Schedule Types
export interface ExamSchedule {
  id: string;
  examName: string;
  title?: string; // Frontend alias for examName
  examType: 'First Term' | 'Second Term' | 'Final' | 'Unit Test';
  stream: 'General' | 'Technical';
  classRange: {
    from: number;
    to: number;
  };
  classFrom?: number; // Frontend convenience field
  classTo?: number; // Frontend convenience field
  class: string; // Optional for backwards compatibility
  subject?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  fullMarks?: number;
  passMarks?: number;
  academicYear: string;
  description?: string;
  invigilator?: string;
  scheduleImage?: string;
}

// Teacher Management Types
export interface Teacher {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  department: string;
  designation: 'Principal' | 'Vice Principal' | 'Senior Teacher' | 'Teacher' | 'Assistant Teacher';
  qualification: string;
  experience: string;
  dateOfJoining: string;
  subjects: string[];
  classes: string[];
  salary?: number;
  status: 'active' | 'inactive' | 'on-leave';
  avatar?: string;
}
