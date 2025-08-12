import { z } from 'zod';

export const createHostelSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Hostel name must be at least 3 characters'),
    address: z.string().min(10, 'Address must be at least 10 characters'),
    contactInfo: z.object({
      phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number'),
      email: z.string().email('Invalid email address'),
      manager: z.string().min(2, 'Manager name must be at least 2 characters'),
    }),
  }),
});

export const updateHostelSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Hostel name must be at least 3 characters').optional(),
    address: z.string().min(10, 'Address must be at least 10 characters').optional(),
    contactInfo: z.object({
      phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number').optional(),
      email: z.string().email('Invalid email address').optional(),
      manager: z.string().min(2, 'Manager name must be at least 2 characters').optional(),
    }).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid hostel ID'),
  }),
});

export const getHostelSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid hostel ID'),
  }),
});

export const listHostelsSchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    search: z.string().optional(),
  }),
});

export const assignOwnerSchema = z.object({
  body: z.object({
    userId: z.string().uuid('Invalid user ID'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid hostel ID'),
  }),
});