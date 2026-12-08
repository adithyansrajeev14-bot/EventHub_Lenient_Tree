import { z } from 'zod';

export const listEnrollmentsQuerySchema = z.object({
  status: z.enum(['all', 'registered', 'cancelled', 'attended']).optional(),
});

export const createEnrollmentSchema = z.object({
  event_id: z.string().uuid('Invalid event ID.'),
});

export const updateAttendanceSchema = z.object({
  status: z.enum(['registered', 'attended']).optional(),
});
