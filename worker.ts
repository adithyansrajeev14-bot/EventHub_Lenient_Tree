import { setRuntimeEnv } from './server/src/config/supabase.js';
import { demoLogin, demoRegister, getMe } from './server/src/controllers/auth.controller.js';
import { getAdminStats } from './server/src/controllers/admin.controller.js';
import {
  cancelEnrollment,
  enrollInEvent,
  listMyEnrollments,
  updateAttendance,
} from './server/src/controllers/enrollments.controller.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEventParticipants,
  listEvents,
  updateEvent,
  updateEventStatus,
} from './server/src/controllers/events.controller.js';
import { getHealth } from './server/src/controllers/health.controller.js';
import {
  createStudent,
  deleteStudent,
  getStudentById,
  listStudents,
  updateStudent,
} from './server/src/controllers/students.controller.js';
import { errorHandler, notFoundHandler } from './server/src/middleware/errorHandler.js';
import { optionalAuth, requireAuth } from './server/src/middleware/requireAuth.js';
import { requireRole } from './server/src/middleware/requireRole.js';
import { validate } from './server/src/middleware/validate.js';
import { uuidParamSchema } from './server/src/validators/common.validator.js';
import {
  createEnrollmentSchema,
  listEnrollmentsQuerySchema,
  updateAttendanceSchema,
} from './server/src/validators/enrollments.validator.js';
import {
  emptyOrOptionalBodySchema,
  emptyQuerySchema,
  eventBodySchema,
  listEventsQuerySchema,
  updateEventStatusSchema,
} from './server/src/validators/events.validator.js';
import {
  createStudentSchema,
  deleteStudentQuerySchema,
  listStudentsQuerySchema,
  updateStudentSchema,
} from './server/src/validators/students.validator.js';

interface WorkerEnv {
  ASSETS?: {
    fetch: (request: Request) => Promise<Response>;
  };
  [key: string]: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handler = (req: any, res: any, next: (err?: any) => void) => unknown;

interface RouteDef {
  method: string;
  pattern: string;
  handlers: Handler[];
}

const ROUTES: RouteDef[] = [
  { method: 'GET', pattern: '/api/health', handlers: [getHealth] },

  { method: 'GET', pattern: '/api/auth/me', handlers: [requireAuth, getMe] },
  { method: 'POST', pattern: '/api/auth/demo-login', handlers: [demoLogin] },
  { method: 'POST', pattern: '/api/auth/demo-register', handlers: [demoRegister] },

  {
    method: 'GET',
    pattern: '/api/events',
    handlers: [optionalAuth, validate({ query: listEventsQuerySchema }), listEvents],
  },
  {
    method: 'GET',
    pattern: '/api/events/:id',
    handlers: [
      optionalAuth,
      validate({ params: uuidParamSchema, query: emptyQuerySchema }),
      getEventById,
    ],
  },
  {
    method: 'POST',
    pattern: '/api/events',
    handlers: [requireAuth, requireRole('admin'), validate({ body: eventBodySchema }), createEvent],
  },
  {
    method: 'PUT',
    pattern: '/api/events/:id',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ params: uuidParamSchema, body: eventBodySchema }),
      updateEvent,
    ],
  },
  {
    method: 'PATCH',
    pattern: '/api/events/:id/status',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ params: uuidParamSchema, body: updateEventStatusSchema }),
      updateEventStatus,
    ],
  },
  {
    method: 'DELETE',
    pattern: '/api/events/:id',
    handlers: [requireAuth, requireRole('admin'), validate({ params: uuidParamSchema }), deleteEvent],
  },
  {
    method: 'GET',
    pattern: '/api/events/:id/participants',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ params: uuidParamSchema, query: emptyQuerySchema }),
      getEventParticipants,
    ],
  },
  {
    method: 'POST',
    pattern: '/api/events/:id/enroll',
    handlers: [
      requireAuth,
      validate({ params: uuidParamSchema, body: emptyOrOptionalBodySchema }),
      enrollInEvent,
    ],
  },

  {
    method: 'GET',
    pattern: '/api/enrollments',
    handlers: [requireAuth, validate({ query: listEnrollmentsQuerySchema }), listMyEnrollments],
  },
  {
    method: 'GET',
    pattern: '/api/enrollments/my',
    handlers: [requireAuth, validate({ query: listEnrollmentsQuerySchema }), listMyEnrollments],
  },
  {
    method: 'POST',
    pattern: '/api/enrollments',
    handlers: [requireAuth, validate({ body: createEnrollmentSchema }), enrollInEvent],
  },
  {
    method: 'PATCH',
    pattern: '/api/enrollments/:id/cancel',
    handlers: [requireAuth, validate({ params: uuidParamSchema }), cancelEnrollment],
  },
  {
    method: 'DELETE',
    pattern: '/api/enrollments/:id',
    handlers: [requireAuth, validate({ params: uuidParamSchema }), cancelEnrollment],
  },
  {
    method: 'PATCH',
    pattern: '/api/enrollments/:id/attendance',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ params: uuidParamSchema, body: updateAttendanceSchema }),
      updateAttendance,
    ],
  },

  {
    method: 'GET',
    pattern: '/api/students',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ query: listStudentsQuerySchema }),
      listStudents,
    ],
  },
  {
    method: 'GET',
    pattern: '/api/students/:id',
    handlers: [requireAuth, validate({ params: uuidParamSchema }), getStudentById],
  },
  {
    method: 'POST',
    pattern: '/api/students',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ body: createStudentSchema }),
      createStudent,
    ],
  },
  {
    method: 'PUT',
    pattern: '/api/students/:id',
    handlers: [requireAuth, validate({ params: uuidParamSchema, body: updateStudentSchema }), updateStudent],
  },
  {
    method: 'DELETE',
    pattern: '/api/students/:id',
    handlers: [
      requireAuth,
      requireRole('admin'),
      validate({ params: uuidParamSchema, query: deleteStudentQuerySchema }),
      deleteStudent,
    ],
  },

  {
    method: 'GET',
    pattern: '/api/admin/stats',
    handlers: [requireAuth, requireRole('admin'), getAdminStats],
  },
];

function matchRoute(method: string, pathname: string): { route: RouteDef; params: Record<string, string> } | null {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const reqSegs = cleanPath.split('/');

  for (const route of ROUTES) {
    if (route.method !== method) continue;
    const routeSegs = route.pattern.split('/');
    if (routeSegs.length !== reqSegs.length) continue;

    const params: Record<string, string> = {};
    let matched = true;
    for (let i = 0; i < routeSegs.length; i += 1) {
      const rSeg = routeSegs[i];
      const pSeg = reqSegs[i];
      if (rSeg.startsWith(':')) {
        params[rSeg.slice(1)] = decodeURIComponent(pSeg);
      } else if (rSeg !== pSeg) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return { route, params };
    }
  }
  return null;
}

function syncEnvToProcess(env: WorkerEnv) {
  setRuntimeEnv(env, { requireSupabase: true });
  if (typeof process === 'undefined' || !process.env) return;
  try {
    process.env.REQUIRE_SUPABASE = 'true';
    for (const [key, value] of Object.entries(env || {})) {
      if (typeof value === 'string') {
        process.env[key] = value;
      }
    }
  } catch {
    // Ignore if process.env is immutable in the host runtime
  }
}

function corsHeaders(request: Request, url: URL, env: WorkerEnv): Record<string, string> {
  const origin = request.headers.get('origin');
  if (!origin) return {};

  const configured = [env.CLIENT_URL, env.APP_URL]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .flatMap((v) => v.split(','))
    .map((v) => v.trim().replace(/\/+$/, ''));

  const cleanOrigin = origin.replace(/\/+$/, '');
  const isAllowed =
    cleanOrigin === url.origin ||
    configured.includes(cleanOrigin) ||
    cleanOrigin.endsWith('.workers.dev') ||
    cleanOrigin.endsWith('.pages.dev');

  if (!isAllowed) return {};

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    Vary: 'Origin',
  };
}

async function handleApiRequest(request: Request, url: URL, env: WorkerEnv): Promise<Response> {
  const extraHeaders = corsHeaders(request, url, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: extraHeaders });
  }

  let statusCode = 200;
  let responseBody: unknown = null;
  let sent = false;

  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      responseBody = payload;
      sent = true;
      return res;
    },
  };

  const headersObj: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headersObj[key.toLowerCase()] = value;
  });

  let parsedBody: unknown = undefined;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const rawText = await request.text();
    if (rawText.trim().length > 0) {
      try {
        parsedBody = JSON.parse(rawText);
      } catch {
        const parseErr = Object.assign(new SyntaxError('Invalid JSON'), {
          status: 400,
          type: 'entity.parse.failed',
        });
        errorHandler(parseErr, { method: request.method, originalUrl: url.pathname }, res, () => {});
        return Response.json(responseBody, { status: statusCode, headers: extraHeaders });
      }
    }
  }

  const match = matchRoute(request.method.toUpperCase(), url.pathname);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const req: any = {
    method: request.method.toUpperCase(),
    path: url.pathname,
    originalUrl: url.pathname + url.search,
    headers: headersObj,
    query: Object.fromEntries(url.searchParams.entries()),
    params: match?.params || {},
    body: parsedBody ?? {},
    validated: undefined,
    user: undefined,
    authUser: undefined,
  };

  if (!match) {
    notFoundHandler(req, res);
    return Response.json(responseBody, { status: statusCode, headers: extraHeaders });
  }

  try {
    for (const handler of match.route.handlers) {
      if (sent) break;
      await new Promise<void>((resolve, reject) => {
        let settled = false;
        const next = (err?: unknown) => {
          if (settled) return;
          settled = true;
          if (err !== undefined && err !== null) {
            reject(err);
          } else {
            resolve();
          }
        };
        try {
          const maybePromise = handler(req, res, next);
          if (maybePromise && typeof (maybePromise as Promise<unknown>).then === 'function') {
            (maybePromise as Promise<unknown>)
              .then(() => {
                if (!settled && sent) {
                  settled = true;
                  resolve();
                }
              })
              .catch((err) => {
                if (!settled) {
                  settled = true;
                  reject(err);
                }
              });
          } else if (!settled && sent) {
            settled = true;
            resolve();
          }
        } catch (err) {
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      });
    }
  } catch (err) {
    errorHandler(err, req, res, () => {});
  }

  if (!sent) {
    notFoundHandler(req, res);
  }

  return Response.json(responseBody, { status: statusCode, headers: extraHeaders });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    syncEnvToProcess(env);
    const url = new URL(request.url);

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, url, env);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not found', { status: 404 });
  },
};
