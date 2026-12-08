import { z } from 'zod';

const categoryEnum = z.enum([
  'workshop',
  'hackathon',
  'seminar',
  'cultural',
  'sports',
  'other',
]);

const departmentEnum = z.enum(['CSE', 'ECE', 'EEE', 'ME', 'CE', 'All']);
const statusEnum = z.enum(['draft', 'published', 'cancelled', 'completed']);

export const listEventsQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.enum(['all', 'workshop', 'hackathon', 'seminar', 'cultural', 'sports', 'other']).optional(),
  date: z.enum(['all', 'this-week', 'later', 'past']).optional(),
  status: z.enum(['all', 'draft', 'published', 'cancelled', 'completed']).optional(),
  department: z.enum(['All', 'CSE', 'ECE', 'EEE', 'ME', 'CE']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

export const eventBodySchema = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(180),
    description: z.string().trim().min(5, 'Description must be at least 5 characters.').max(4000),
    category: categoryEnum,
    department: departmentEnum.default('All'),
    venue: z.string().trim().min(2, 'Venue is required.').max(180),
    start_at: z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid start date.'),
    end_at: z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid end date.'),
    registration_deadline: z
      .string()
      .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid registration deadline.'),
    capacity: z.coerce.number().int().min(1, 'Capacity must be greater than 0.'),
    banner_url: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(
        (v) => !v || /^https?:\/\//i.test(v),
        'Banner URL must start with http:// or https://'
      ),
    status: statusEnum.default('published'),
  })
  .refine((data) => new Date(data.end_at).getTime() > new Date(data.start_at).getTime(), {
    message: 'End time must be after start time.',
    path: ['end_at'],
  })
  .refine(
    (data) =>
      new Date(data.registration_deadline).getTime() <= new Date(data.start_at).getTime(),
    {
      message: 'Registration deadline must be on or before the event start time.',
      path: ['registration_deadline'],
    }
  );

export const updateEventStatusSchema = z.object({
  status: statusEnum,
});

export const emptyQuerySchema = z.object({}).strict();
export const emptyOrOptionalBodySchema = z.object({}).strict().optional().default({});
