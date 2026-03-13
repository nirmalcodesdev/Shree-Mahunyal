import { z } from 'zod';

export const createStudentSchema = z.object({
  body: z.object({
    studentId: z.string().min(1, 'Student ID is required'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    class: z.string().min(1, 'Class is required'),
    stream: z.enum(['General', 'Technical']).optional().nullable(),
    section: z.string().optional().nullable(),
    rollNumber: z.number().int().nonnegative('Roll number cannot be negative'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    address: z.string().min(5, 'Address must be at least 5 characters'),
    guardianName: z.string().min(2, 'Guardian name is required'),
    guardianPhone: z.string().min(10, 'Guardian phone must be at least 10 digits'),
    dateOfBirth: z.string().or(z.date()),
    enrollmentDate: z.string().or(z.date()).optional(),
    status: z.enum(['active', 'inactive', 'graduated']).optional(),
  }),
});

export const updateStudentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Student ID is required'),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    class: z.string().optional(),
    stream: z.enum(['General', 'Technical']).optional().nullable(),
    section: z.string().optional().nullable(),
    rollNumber: z.number().int().nonnegative().optional(),
    phone: z.string().min(10).optional(),
    address: z.string().min(5).optional(),
    guardianName: z.string().min(2).optional(),
    guardianPhone: z.string().min(10).optional(),
    dateOfBirth: z.string().or(z.date()).optional(),
    status: z.enum(['active', 'inactive', 'graduated']).optional(),
  }),
});

export const getStudentSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Student ID is required'),
  }),
});
