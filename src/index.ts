import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { logger } from 'hono/logger';
import { AppError, mapPostgresError } from './lib/error';
import { fail, ok } from './lib/response';
import type { Variables } from './types/env';

const app = new OpenAPIHono<{ Bindings: Env; Variables: Variables }>();

const routes = app
  .basePath('/api/v1')
  .use('*', logger())
  .use('*', cors())
  .get('/health', (c) => {
    return ok(c, { status: 'ok' });
  });

app.doc('/api/v1/doc', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'My Hono API',
  },
});

app.get('/api/v1/ui', swaggerUI({ url: '/api/v1/doc' }));

app.onError((err, c) => {
  if (err instanceof AppError) {
    return fail(c, err.code, err.message, err.status, err.details);
  }

  if (err instanceof HTTPException) {
    return fail(c, `HTTP_${err.status}`, err.message || 'Request failed', err.status);
  }

  const mappedPgError = mapPostgresError(err);
  if (mappedPgError) {
    return fail(
      c,
      mappedPgError.code,
      mappedPgError.message,
      mappedPgError.status,
      mappedPgError.details
    );
  }

  console.error('Unhandled error:', err);
  return fail(c, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred', 500);
});

app.notFound((c) => {
  return fail(c, 'NOT_FOUND', 'Route not found', 404);
});

export type AppType = typeof routes;
export default app;
