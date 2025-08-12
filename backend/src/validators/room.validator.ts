import { z } from 'zod';

export const createRoomSchema = z.object({
  body: z.object({
    hostelId: z.string().uuid('Invalid hostel ID'),
    roomNumber: z.string().min(1, 'Room number is required'),
    floor: z.string().min(1, 'Floor is required'),
    roomType: z.enum(['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY']),
    capacity: z.number().int().min(1, 'Capacity must be at least 1').max(10, 'Capacity cannot exceed 10'),
    amenities: z.array(z.string()).optional(),
  }),
});

export const updateRoomSchema = z.object({
  body: z.object({
    roomNumber: z.string().min(1, 'Room number is required').optional(),
    floor: z.string().min(1, 'Floor is required').optional(),
    roomType: z.enum(['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY']).optional(),
    capacity: z.number().int().min(1, 'Capacity must be at least 1').max(10, 'Capacity cannot exceed 10').optional(),
    amenities: z.array(z.string()).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid room ID'),
  }),
});

export const getRoomSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid room ID'),
  }),
});

export const listRoomsSchema = z.object({
  query: z.object({
    hostelId: z.string().uuid('Invalid hostel ID').optional(),
    floor: z.string().optional(),
    roomType: z.enum(['SINGLE', 'DOUBLE', 'TRIPLE', 'DORMITORY']).optional(),
    status: z.enum(['AVAILABLE', 'FULL', 'MAINTENANCE']).optional(),
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  }),
});