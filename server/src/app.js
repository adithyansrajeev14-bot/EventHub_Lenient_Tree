import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import enrollmentsRoutes from './routes/enrollments.routes.js';
import eventsRoutes from './routes/events.routes.js';
import healthRoutes from './routes/health.routes.js';
import studentsRoutes from './routes/students.routes.js';

function normalizeOrigin(value) {
  if (!value || typeof value !== 'string') return '';
  return value.trim().replace(/\/+$/, '');
}

function getConfiguredOrigins() {
  const raw = [process.env.CLIENT_URL, process.env.APP_URL]
    .filter(Boolean)
    .flatMap((entry) => String(entry).split(','))
    .map(normalizeOrigin)
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    raw.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  return new Set(raw);
}

function isSameOrigin(origin, req) {
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const forwardedHost = String(req.headers['x-forwarded-host'] || '')
      .split(',')[0]
      .trim();
    const requestHost = forwardedHost || String(req.headers.host || '').trim();
    return Boolean(requestHost && parsed.host === requestHost);
  } catch {
    return false;
  }
}

export function createApp({
  includeGlobalNotFound = true,
  includeErrorHandler = true,
} = {}) {
  const app = express();

  app.use(
    cors((req, callback) => {
      const origin = normalizeOrigin(req.headers.origin);
      if (!origin) {
        return callback(null, { origin: false });
      }
      const allowedOrigins = getConfiguredOrigins();
      if (allowedOrigins.has(origin) || isSameOrigin(origin, req)) {
        return callback(null, { origin: true, credentials: true });
      }
      return callback(new Error('CORS: Origin not allowed'));
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventsRoutes);
  app.use('/api/enrollments', enrollmentsRoutes);
  app.use('/api/students', studentsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', notFoundHandler);

  if (includeGlobalNotFound) {
    app.use(notFoundHandler);
  }
  if (includeErrorHandler) {
    app.use(errorHandler);
  }

  return app;
}

const app = createApp();

export default app;

