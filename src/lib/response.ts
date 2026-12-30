import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export function ok<T>(c: Context, data: T, status: ContentfulStatusCode = 200) {
  return c.json(
    {
      success: true as const,
      data,
    },
    status
  );
}

export function created<T>(c: Context, data: T) {
  return ok(c, data, 201);
}

export function paginated<T>(
  c: Context,
  data: T[],
  meta: PaginationMeta,
  status: ContentfulStatusCode = 200
) {
  return c.json(
    {
      success: true as const,
      data,
      meta,
    },
    status
  );
}

export function fail(
  c: Context,
  code: string,
  message: string,
  status: ContentfulStatusCode = 400,
  details?: unknown
) {
  return c.json(
    {
      success: false as const,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    status
  );
}
