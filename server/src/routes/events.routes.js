import { Router } from 'express';
import { enrollInEvent } from '../controllers/enrollments.controller.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEventParticipants,
  listEvents,
  updateEvent,
  updateEventStatus,
} from '../controllers/events.controller.js';
import { optionalAuth, requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { uuidParamSchema } from '../validators/common.validator.js';
import {
  emptyOrOptionalBodySchema,
  emptyQuerySchema,
  eventBodySchema,
  listEventsQuerySchema,
  updateEventStatusSchema,
} from '../validators/events.validator.js';

const router = Router();

router.get('/', optionalAuth, validate({ query: listEventsQuerySchema }), listEvents);
router.get('/:id', optionalAuth, validate({ params: uuidParamSchema, query: emptyQuerySchema }), getEventById);

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  validate({ body: eventBodySchema }),
  createEvent
);

router.put(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema, body: eventBodySchema }),
  updateEvent
);

router.patch(
  '/:id/status',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema, body: updateEventStatusSchema }),
  updateEventStatus
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema }),
  deleteEvent
);

router.get(
  '/:id/participants',
  requireAuth,
  requireRole('admin'),
  validate({ params: uuidParamSchema, query: emptyQuerySchema }),
  getEventParticipants
);

router.post(
  '/:id/enroll',
  requireAuth,
  validate({ params: uuidParamSchema, body: emptyOrOptionalBodySchema }),
  enrollInEvent
);

export default router;
