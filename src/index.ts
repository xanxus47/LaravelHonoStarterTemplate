import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { logger } from 'hono/logger';
import { AppError, mapPostgresError } from './lib/errors';
import { fail, ok } from './lib/response';

export interface Env {
  DATABASE_URL: string;
  ENVIRONMENT?: string;
}

export interface Variables {
  requestId?: string;
}

const app = new Hono<{ Bindings: Env; Variables: Variables }>()
  .basePath('/api/v1')
  .use('*', logger())
  .use('*', cors())
  .get('/health', (c) => {
    return ok(c, { status: 'ok' });
  });

app.onError((err, c) => {
  if (err instanceof AppError) {
    return fail(c, err.code, err.message, err.status);
  }

  if (err instanceof HTTPException) {
    const status = err.status;
    return fail(c, `HTTP_${status}`, err.message || 'Request failed', status);
  }

  const mappedPgError = mapPostgresError(err);
  if (mappedPgError) {
    return fail(c, mappedPgError.code, mappedPgError.message, mappedPgError.status);
  }

  // Log internally on Workers without exposing stack traces or SQL errors to clients
  console.error('Unhandled error:', err);

  return fail(c, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred', 500);
});

app.notFound((c) => {
  return fail(c, 'NOT_FOUND', 'Route not found', 404);
});

export type AppType = typeof app;
export default app;
