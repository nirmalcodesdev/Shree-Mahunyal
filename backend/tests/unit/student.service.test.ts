import studentService from '../../src/services/student.service';
import studentRepository from '../../src/repositories/student.repository';
import { NotFoundError, ValidationError } from '../../src/types';

jest.mock('../../src/repositories/student.repository');

describe('Student Service', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getStudentById', () => {
    it('should return student if found', async () => {
      const mockStudent = {
        _id: '123',
        studentId: 'SMS2024001',
        name: 'Test Student',
        email: 'test@example.com',
      };

      (studentRepository.findById as jest.Mock).mockResolvedValue(mockStudent);

      const result = await studentService.getStudentById('123');

      expect(result).toEqual(mockStudent);
      expect(studentRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should throw NotFoundError if student not found', async () => {
      (studentRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(studentService.getStudentById('123')).rejects.toThrow(NotFoundError);
    });
  });

  describe('createStudent', () => {
    it('should create student if student ID is unique', async () => {
      const mockStudentData = {
        studentId: 'SMS2024001',
        name: 'Test Student',
        email: 'test@example.com',
      };

      (studentRepository.findByStudentId as jest.Mock).mockResolvedValue(null);
      (studentRepository.create as jest.Mock).mockResolvedValue(mockStudentData);

      const result = await studentService.createStudent(mockStudentData);

      expect(result).toEqual(mockStudentData);
      expect(studentRepository.create).toHaveBeenCalledWith(mockStudentData);
    });

    it('should throw ValidationError if student ID already exists', async () => {
      const mockStudentData = {
        studentId: 'SMS2024001',
        name: 'Test Student',
        email: 'test@example.com',
      };

      (studentRepository.findByStudentId as jest.Mock).mockResolvedValue({ id: '123' });

      await expect(studentService.createStudent(mockStudentData)).rejects.toThrow(ValidationError);
    });
  });
});
