import { z } from 'zod';

// Admission application validation schema
export const createAdmissionSchema = z.object({
  body: z.object({
    // Student Information
    applicantName: z
      .string()
      .min(3, 'Applicant name must be at least 3 characters')
      .max(100, 'Applicant name must not exceed 100 characters')
      .trim(),
    dateOfBirth: z
      .string()
      .refine((date) => !isNaN(Date.parse(date)), 'Invalid date format'),
    gender: z
      .enum(['male', 'female', 'other'], { required_error: 'Gender is required' }),
    nationality: z
      .string()
      .min(2, 'Nationality is required')
      .max(50, 'Nationality must not exceed 50 characters')
      .trim(),
    
    // Contact Information
    email: z
      .string()
      .email('Invalid email address')
      .toLowerCase()
      .trim(),
    phone: z
      .string()
      .min(10, 'Phone number must be at least 10 digits')
      .max(15, 'Phone number must not exceed 15 digits')
      .regex(/^[0-9+\-\s()]*$/, 'Invalid phone number format'),
    permanentAddress: z
      .string()
      .min(5, 'Permanent address must be at least 5 characters')
      .max(200, 'Permanent address must not exceed 200 characters')
      .trim(),
    temporaryAddress: z
      .string()
      .max(200, 'Temporary address must not exceed 200 characters')
      .trim()
      .optional(),
    city: z
      .string()
      .min(2, 'City is required')
      .max(50, 'City must not exceed 50 characters')
      .trim(),
    district: z
      .string()
      .min(2, 'District is required')
      .max(50, 'District must not exceed 50 characters')
      .trim(),
    province: z
      .string()
      .min(2, 'Province is required')
      .max(50, 'Province must not exceed 50 characters')
      .trim(),
    
    // Guardian Information
    guardianName: z
      .string()
      .min(3, 'Guardian name must be at least 3 characters')
      .max(100, 'Guardian name must not exceed 100 characters')
      .trim(),
    guardianPhone: z
      .string()
      .min(10, 'Guardian phone must be at least 10 digits')
      .max(15, 'Guardian phone must not exceed 15 digits')
      .regex(/^[0-9+\-\s()]*$/, 'Invalid phone number format'),
    guardianEmail: z
      .string()
      .email('Invalid guardian email address')
      .toLowerCase()
      .trim()
      .optional()
      .or(z.literal('')),
    guardianRelation: z
      .enum(['father', 'mother', 'grandfather', 'grandmother', 'uncle', 'aunt', 'brother', 'sister', 'other'], 
        { required_error: 'Guardian relation is required' }),
    guardianOccupation: z
      .string()
      .min(2, 'Guardian occupation is required')
      .max(100, 'Guardian occupation must not exceed 100 characters')
      .trim(),
    guardianAddress: z
      .string()
      .max(200, 'Guardian address must not exceed 200 characters')
      .trim()
      .optional(),
    
    // Emergency Contact
    emergencyContactName: z
      .string()
      .max(100, 'Emergency contact name must not exceed 100 characters')
      .trim()
      .optional(),
    emergencyContactPhone: z
      .string()
      .max(15, 'Emergency contact phone must not exceed 15 digits')
      .regex(/^[0-9+\-\s()]*$/, 'Invalid phone number format')
      .optional()
      .or(z.literal('')),
    emergencyContactRelation: z
      .string()
      .max(50, 'Emergency contact relation must not exceed 50 characters')
      .trim()
      .optional(),
    
    // Academic Information
    applyingForClass: z
      .string()
      .min(1, 'Applying for class is required'),
    stream: z
      .enum(['General', 'Technical'])
      .optional(),
    previousSchool: z
      .string()
      .max(100, 'Previous school name must not exceed 100 characters')
      .trim()
      .optional(),
    previousClass: z
      .string()
      .max(50, 'Previous class must not exceed 50 characters')
      .trim()
      .optional(),
    previousPercentage: z
      .number()
      .min(0, 'Percentage cannot be negative')
      .max(100, 'Percentage cannot exceed 100')
      .optional()
      .or(z.string().transform((val) => val ? parseFloat(val) : undefined)),
    hasTransferCertificate: z
      .boolean()
      .optional()
      .or(z.string().transform((val) => val === 'true')),
    
    // Additional Information
    medicalConditions: z
      .string()
      .max(500, 'Medical conditions must not exceed 500 characters')
      .trim()
      .optional(),
    specialNeeds: z
      .string()
      .max(500, 'Special needs must not exceed 500 characters')
      .trim()
      .optional(),
    extracurricularInterests: z
      .string()
      .max(500, 'Extracurricular interests must not exceed 500 characters')
      .trim()
      .optional(),
    
    // Optional remarks
    remarks: z
      .string()
      .max(500, 'Remarks must not exceed 500 characters')
      .trim()
      .optional(),
  }),
});

// Update admission schema (for admin)
export const updateAdmissionSchema = z.object({
  body: z.object({
    // Student Information
    applicantName: z
      .string()
      .min(3)
      .max(100)
      .trim()
      .optional(),
    dateOfBirth: z
      .string()
      .refine((date) => !isNaN(Date.parse(date)), 'Invalid date format')
      .optional(),
    gender: z
      .enum(['male', 'female', 'other'])
      .optional(),
    nationality: z
      .string()
      .max(50)
      .trim()
      .optional(),
    
    // Contact Information
    email: z
      .string()
      .email()
      .toLowerCase()
      .trim()
      .optional(),
    phone: z
      .string()
      .min(10)
      .max(15)
      .optional(),
    permanentAddress: z
      .string()
      .min(5)
      .max(200)
      .trim()
      .optional(),
    temporaryAddress: z
      .string()
      .max(200)
      .trim()
      .optional(),
    city: z
      .string()
      .max(50)
      .trim()
      .optional(),
    district: z
      .string()
      .max(50)
      .trim()
      .optional(),
    province: z
      .string()
      .max(50)
      .trim()
      .optional(),
    
    // Guardian Information
    guardianName: z
      .string()
      .min(3)
      .max(100)
      .trim()
      .optional(),
    guardianPhone: z
      .string()
      .min(10)
      .max(15)
      .optional(),
    guardianEmail: z
      .string()
      .email()
      .toLowerCase()
      .trim()
      .optional(),
    guardianRelation: z
      .enum(['father', 'mother', 'grandfather', 'grandmother', 'uncle', 'aunt', 'brother', 'sister', 'other'])
      .optional(),
    guardianOccupation: z
      .string()
      .max(100)
      .trim()
      .optional(),
    guardianAddress: z
      .string()
      .max(200)
      .trim()
      .optional(),
    
    // Emergency Contact
    emergencyContactName: z
      .string()
      .max(100)
      .trim()
      .optional(),
    emergencyContactPhone: z
      .string()
      .max(15)
      .optional(),
    emergencyContactRelation: z
      .string()
      .max(50)
      .trim()
      .optional(),
    
    // Academic Information
    applyingForClass: z
      .string()
      .optional(),
    stream: z
      .enum(['General', 'Technical'])
      .optional(),
    previousSchool: z
      .string()
      .max(100)
      .trim()
      .optional(),
    previousClass: z
      .string()
      .max(50)
      .trim()
      .optional(),
    previousPercentage: z
      .number()
      .min(0)
      .max(100)
      .optional(),
    hasTransferCertificate: z
      .boolean()
      .optional(),
    
    // Additional Information
    medicalConditions: z
      .string()
      .max(500)
      .trim()
      .optional(),
    specialNeeds: z
      .string()
      .max(500)
      .trim()
      .optional(),
    extracurricularInterests: z
      .string()
      .max(500)
      .trim()
      .optional(),
    
    // Status
    status: z
      .enum(['pending', 'accepted', 'rejected', 'waitlisted'])
      .optional(),
    remarks: z
      .string()
      .max(500)
      .trim()
      .optional(),
  }),
});

export const admissionQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    status: z
      .enum(['pending', 'accepted', 'rejected', 'waitlisted'])
      .optional(),
    applyingForClass: z
      .string()
      .optional(),
  }),
});
