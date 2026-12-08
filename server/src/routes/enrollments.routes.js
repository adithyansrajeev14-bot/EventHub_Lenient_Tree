import { Router } from 'express';
import {
  cancelEnrollment,
  enrollInEvent,
  listMyEnrollments,
  updateAttendance,
} from '../controllers/enrollments.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { uuidParamSchema } from '../validators/common.validator.js';
import {
  createEnrollmentSchema,
  listEnrollmentsQuerySchema,
  updateAttendanceSchema,
} from '../validators/enrollments.validator.js';

const router = Router();

router.get('/', requireAuth, validate({ query: listEnrollmentsQuerySchema }), listMyEnrollments);
router.get('/my', requireAuth, validate({ query: listEnrollmentsQuerySchema }), listMyEnrollments);

router.post('/', requireAuth, validate({ body: createEnrollmentSchema }), enrollInEvent);

router.patch(
  '/:id/cancel',
  requireAuth,
  validate({ params: uuidParamSchema }),
  cancelEnrollment
);

router.delete(
  '/:id',
  requireAuth,
  validate({ params: uuidParamSchema }),
  cancelEnrollment
);

router.patch(
  '/:id/attendance',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema, body: updateAttendanceSchema }),
  updateAttendance
);

export default router;
