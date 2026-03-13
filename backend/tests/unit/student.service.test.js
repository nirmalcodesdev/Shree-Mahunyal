"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const student_service_1 = __importDefault(require("../../src/services/student.service"));
const student_repository_1 = __importDefault(require("../../src/repositories/student.repository"));
const types_1 = require("../../src/types");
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
            student_repository_1.default.findById.mockResolvedValue(mockStudent);
            const result = await student_service_1.default.getStudentById('123');
            expect(result).toEqual(mockStudent);
            expect(student_repository_1.default.findById).toHaveBeenCalledWith('123');
        });
        it('should throw NotFoundError if student not found', async () => {
            student_repository_1.default.findById.mockResolvedValue(null);
            await expect(student_service_1.default.getStudentById('123')).rejects.toThrow(types_1.NotFoundError);
        });
    });
    describe('createStudent', () => {
        it('should create student if student ID is unique', async () => {
            const mockStudentData = {
                studentId: 'SMS2024001',
                name: 'Test Student',
                email: 'test@example.com',
            };
            student_repository_1.default.findByStudentId.mockResolvedValue(null);
            student_repository_1.default.create.mockResolvedValue(mockStudentData);
            const result = await student_service_1.default.createStudent(mockStudentData);
            expect(result).toEqual(mockStudentData);
            expect(student_repository_1.default.create).toHaveBeenCalledWith(mockStudentData);
        });
        it('should throw ValidationError if student ID already exists', async () => {
            const mockStudentData = {
                studentId: 'SMS2024001',
                name: 'Test Student',
                email: 'test@example.com',
            };
            student_repository_1.default.findByStudentId.mockResolvedValue({ id: '123' });
            await expect(student_service_1.default.createStudent(mockStudentData)).rejects.toThrow(types_1.ValidationError);
        });
    });
});
//# sourceMappingURL=student.service.test.js.map