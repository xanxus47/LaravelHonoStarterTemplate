import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { AppError, mapPostgresError } from './lib/error';
import { fail, ok } from './lib/response';

const app = new OpenAPIHono<{ Bindings: Env; Variables: Variables }>()
  .basePath('/api/v1')
  .use('*', logger())
  .use('*', cors())
  .get('/health', (c) => {
    return ok(c, { status: 'ok' });
  });

app.doc('/doc', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'My Hono API',
  },
});

app.get('/ui', swaggerUI({ url: '/api/v1/doc' }));

app.onError((err, c) => {
  if (err instanceof AppError) {
    return fail(c, err.code, err.message, err.status);
  }

  const mappedPgError = mapPostgresError(err);
  if (mappedPgError) {
    return fail(c, mappedPgError.code, mappedPgError.message, mappedPgError.status);
  }

  console.error('Unhandled error:', err);
  return fail(c, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred', 500);
});

export type AppType = typeof app;
export default app;
