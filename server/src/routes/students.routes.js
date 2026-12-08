import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudentById,
  listStudents,
  updateStudent,
} from '../controllers/students.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { uuidParamSchema } from '../validators/common.validator.js';
import {
  createStudentSchema,
  deleteStudentQuerySchema,
  listStudentsQuerySchema,
  updateStudentSchema,
} from '../validators/students.validator.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  requireRole('admin'),
  validate({ query: listStudentsQuerySchema }),
  listStudents
);

router.get('/:id', requireAuth, validate({ params: uuidParamSchema }), getStudentById);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate({ body: createStudentSchema }),
  createStudent
);

router.put(
  '/:id',
  requireAuth,
  validate({ params: uuidParamSchema, body: updateStudentSchema }),
  updateStudent
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema, query: deleteStudentQuerySchema }),
  deleteStudent
);

export default router;
