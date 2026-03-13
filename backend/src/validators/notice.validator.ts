import { z } from 'zod';

export const createNoticeSchema = z.object({
  body: z.object({
    title: z.string().min(5, 'Title must be at least 5 characters'),
    content: z.string().min(10, 'Content must be at least 10 characters'),
    priority: z.enum(['urgent', 'general']).optional(),
    createdBy: z.string().min(2, 'Creator name is required').optional(), // Optional - will be set automatically from authenticated user
    isPublished: z.boolean().optional(),
    expiresAt: z.string().or(z.date()).optional(),
  }),
});

export const updateNoticeSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Notice ID is required'),
  }),
  body: z.object({
    title: z.string().min(5).optional(),
    content: z.string().min(10).optional(),
    priority: z.enum(['urgent', 'general']).optional(),
    isPublished: z.boolean().optional(),
    expiresAt: z.string().or(z.date()).optional(),
  }),
});

export const getNoticeSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Notice ID is required'),
  }),
});
