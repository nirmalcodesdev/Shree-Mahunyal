import studentRepository from '../repositories/student.repository';
import { NotFoundError, ValidationError } from '../types';
import { IStudent } from '../models/Student.model';

class StudentService {
  async getAllStudents(filters: any, skip: number, limit: number) {
    const filter: any = {};

    console.log('🔵 [StudentService] getAllStudents called with filters:', filters);

    if (filters.studentId) filter.studentId = filters.studentId;
    if (filters.class) filter.class = filters.class;
    if (filters.stream) filter.stream = filters.stream;
    if (filters.section) filter.section = filters.section;
    if (filters.status) filter.status = filters.status;
    if (filters.search) {
      return await studentRepository.search(filters.search, skip, limit);
    }

    console.log('🔍 [StudentService] Applying filter:', JSON.stringify(filter));
    console.log('🔍 [StudentService] Skip:', skip, 'Limit:', limit);

    const result = await studentRepository.findAll(filter, skip, limit);

    console.log('📊 [StudentService] Result:', {
      totalFound: result.students.length,
      total: result.total,
      hasStudents: result.students.length > 0
    });

    if (result.students.length > 0) {
      console.log('✅ [StudentService] First student:', {
        studentId: result.students[0].studentId,
        name: result.students[0].name,
        email: result.students[0].email
      });
    } else {
      console.log('❌ [StudentService] No students found with filter:', filter);
    }

    return result;
  }

  async getStudentById(id: string) {
    const student = await studentRepository.findById(id);
    if (!student) {
      throw new NotFoundError('Student not found');
    }
    return student;
  }

  async createStudent(data: Partial<IStudent>) {
    // Check if student ID already exists
    const existing = await studentRepository.findByStudentId(data.studentId!);
    if (existing) {
      throw new ValidationError('Student ID already exists');
    }

    // Validate stream for classes 9-12
    if (data.class && ['9', '10', '11', '12'].includes(data.class)) {
      if (!data.stream) {
        throw new ValidationError('Stream is required for classes 9-12');
      }
    } else {
      // Clear stream for classes 1-8
      data.stream = null as any;
    }

    // Auto-assign roll number based on alphabetical order
    if (!data.rollNumber || data.rollNumber === 0) {
      data.rollNumber = await this.calculateRollNumber(data.class!, data.section, data.stream);
    }

    // Create student record
    const student = await studentRepository.create(data);

    // Create or update User account and link studentId
    await this.createOrUpdateUserAccount(student);

    return student;
  }

  /**
   * Create or update User account for a student
   * Links User.studentId to Student.studentId for easy data fetching
   */
  private async createOrUpdateUserAccount(student: any) {
    const User = require('../models/User.model').default;

    // Check if user already exists with this email
    let user = await User.findOne({ email: student.email });

    if (user) {
      // Update existing user with studentId link
      user.studentId = student.studentId;
      user.name = student.name;
      await user.save();
    } else {
      // Create new user account for student
      // Default password is studentId (should be changed on first login)
      const bcrypt = require('bcryptjs');
      const defaultPassword = await bcrypt.hash(student.studentId, 12);

      await User.create({
        email: student.email,
        password: defaultPassword,
        name: student.name,
        role: 'student',
        studentId: student.studentId,
        isActive: true,
      });
    }
  }

  private async calculateRollNumber(className: string, section?: string | null, stream?: string): Promise<number> {
    // Build filter for students in same class/section/stream
    const filter: any = {
      class: className,
      status: { $in: ['active', 'inactive'] } // Don't count graduated students
    };

    if (section) {
      filter.section = section;
    } else {
      filter.section = null; // Students with no section
    }

    // For classes 9-12, consider stream
    if (['9', '10', '11', '12'].includes(className)) {
      if (stream) {
        filter.stream = stream;
      }
    }

    // Get all students in the same class/section/stream and sort by name
    const students = await studentRepository.findAll(filter, 0, 1000, { name: 1 });

    // Return next available roll number
    return students.students.length + 1;
  }

  async updateStudent(id: string, data: Partial<IStudent>) {
    // If class is being updated to 1-8, clear the stream field
    if (data.class && !['9', '10', '11', '12'].includes(data.class)) {
      data.stream = null as any;
    }

    // If updating to classes 9-12, ensure stream is provided
    if (data.class && ['9', '10', '11', '12'].includes(data.class)) {
      if (data.stream === undefined) {
        // Get current student to check existing stream
        const currentStudent = await studentRepository.findById(id);
        if (!currentStudent?.stream) {
          throw new ValidationError('Stream is required for classes 9-12');
        }
      }
    }

    const student = await studentRepository.update(id, data);
    if (!student) {
      throw new NotFoundError('Student not found');
    }

    // Sync User account if email or name changed
    if (data.email || data.name) {
      await this.syncUserAccount(student);
    }

    return student;
  }

  /**
   * Sync User account when student data changes
   */
  private async syncUserAccount(student: any) {
    const User = require('../models/User.model').default;

    const user = await User.findOne({ studentId: student.studentId });
    if (user) {
      if (student.email) user.email = student.email;
      if (student.name) user.name = student.name;
      await user.save();
    }
  }

  async deleteStudent(id: string) {
    const student = await studentRepository.delete(id);
    if (!student) {
      throw new NotFoundError('Student not found');
    }
    return student;
  }

  /**
   * Register student account manually with auto-generated password
   * Sends email with credentials
   */
  async registerStudentAccount(studentId: string): Promise<{ success: boolean; message: string; password?: string }> {
    const Student = require('../models/Student.model').default;
    const User = require('../models/User.model').default;
    const emailService = require('./email.service').default;

    // Get student details
    const student = await Student.findById(studentId);
    if (!student) {
      throw new NotFoundError('Student not found');
    }

    // Check if user account already exists
    const existingUser = await User.findOne({ email: student.email });
    if (existingUser && existingUser.studentId) {
      return {
        success: false,
        message: 'User account already exists for this student. Use Reset Password to change their password.',
      };
    }

    // Generate random password (8 characters: alphanumeric)
    const generatePassword = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
      let password = '';
      for (let i = 0; i < 8; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return password;
    };

    const plainPassword = generatePassword();

    // Create or update user account
    if (existingUser) {
      // Update existing user - set password directly to trigger hashing
      existingUser.studentId = student.studentId;
      existingUser.name = student.name;
      // Set password as plain text - pre-save hook will hash it
      existingUser.password = plainPassword;
      existingUser.isModified('password'); // Mark password as modified
      await existingUser.save();
      console.log('✅ Updated existing user account with new password');
    } else {
      // Create new user
      await User.create({
        email: student.email,
        password: plainPassword, // Will be hashed by pre-save hook
        name: student.name,
        role: 'student',
        studentId: student.studentId,
        isActive: true,
      });
      console.log('✅ Created new user account');
    }

    // Send email with credentials
    try {
      await emailService.sendStudentAccountCreatedEmail({
        studentName: student.name,
        email: student.email,
        studentId: student.studentId,
        password: plainPassword,
        class: student.class,
        stream: student.stream,
        section: student.section,
        rollNumber: student.rollNumber,
      });
    } catch (error) {
      console.error('Failed to send account creation email:', error);
      // Don't throw error - account was created successfully
    }

    return {
      success: true,
      message: 'Student account registered successfully. Login credentials sent to email.',
      password: plainPassword, // Return for admin reference (will be shown once)
    };
  }

  async getStudentsByClass(className: string, section: string) {
    return await studentRepository.findByClassAndSection(className, section);
  }

  async reassignRollNumbers(className: string, section?: string | null, stream?: string) {
    // Build filter for students
    const filter: any = {
      class: className,
      status: { $in: ['active', 'inactive'] }
    };

    if (section) {
      filter.section = section;
    } else {
      filter.section = null;
    }

    if (['9', '10', '11', '12'].includes(className) && stream) {
      filter.stream = stream;
    }

    // Get all students sorted by name (alphabetical order)
    const { students } = await studentRepository.findAll(filter, 0, 1000, { name: 1 });

    // Reassign roll numbers based on alphabetical order
    const updatePromises = students.map((student, index) => {
      return studentRepository.update(student._id.toString(), { rollNumber: index + 1 });
    });

    await Promise.all(updatePromises);

    return {
      message: 'Roll numbers reassigned successfully',
      studentsUpdated: students.length
    };
  }
}

export default new StudentService();
