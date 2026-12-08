import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import enrollmentsRoutes from './routes/enrollments.routes.js';
import eventsRoutes from './routes/events.routes.js';
import healthRoutes from './routes/health.routes.js';
import studentsRoutes from './routes/students.routes.js';

const app = express();

const allowedOrigin = process.env.CLIENT_URL;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigin && origin === allowedOrigin) {
        return callback(null, true);
      }
      return callback(new Error('CORS: Origin not allowed'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/enrollments', enrollmentsRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
