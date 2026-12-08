import { z } from 'zod';

const deptEnum = z.enum(['CSE', 'ECE', 'EEE', 'ME', 'CE']);

const yearSchema = z
  .union([
    z.coerce.number().int().min(1).max(4),
    z.enum(['1st Year', '2nd Year', '3rd Year', '4th Year']),
  ])
  .transform((val) => {
    if (typeof val === 'number') return val;
    const map = {
      '1st Year': 1,
      '2nd Year': 2,
      '3rd Year': 3,
      '4th Year': 4,
    };
    return map[val];
  });

export const listStudentsQuerySchema = z.object({
  search: z.string().trim().optional(),
  department: z.enum(['All', 'CSE', 'ECE', 'EEE', 'ME', 'CE']).optional(),
  year: z.enum(['all', '1', '2', '3', '4', '1st Year', '2nd Year', '3rd Year', '4th Year']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const createStudentSchema = z.object({
  register_number: z.string().trim().min(3).max(32).optional(),
  register_no: z.string().trim().min(3).max(32).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  full_name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email('Enter a valid college email.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.').max(25),
  department: deptEnum,
  year: yearSchema,
  password: z.string().min(8).optional(),
}).refine((d) => Boolean(d.name || d.full_name), {
  message: 'Student name is required.',
  path: ['name'],
}).refine((d) => Boolean(d.register_number || d.register_no), {
  message: 'Register number is required.',
  path: ['register_number'],
});

export const updateStudentSchema = z.object({
  register_number: z.string().trim().min(3).max(32).optional(),
  register_no: z.string().trim().min(3).max(32).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  full_name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email('Enter a valid email.').optional(),
  phone: z
    .union([
      z.literal(''),
      z.string().trim().min(7, 'Enter a valid phone number.').max(25),
    ])
    .optional(),
  department: deptEnum.optional(),
  year: yearSchema.optional(),
  is_active: z.boolean().optional(),
});

export const deleteStudentQuerySchema = z.object({
  hard: z.enum(['true', 'false']).optional(),
});
