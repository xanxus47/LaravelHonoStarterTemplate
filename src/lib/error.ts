import type { ContentfulStatusCode } from 'hono/utils/http-status';

export class AppError extends Error {
  public readonly status: ContentfulStatusCode;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    code: string,
    message: string,
    status: ContentfulStatusCode = 400,
    details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Invalid request', code = 'BAD_REQUEST', details?: unknown) {
    super(code, message, 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', code = 'UNAUTHORIZED', details?: unknown) {
    super(code, message, 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', code = 'FORBIDDEN', details?: unknown) {
    super(code, message, 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', code = 'RESOURCE_NOT_FOUND', details?: unknown) {
    super(code, message, 404, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists', code = 'CONFLICT', details?: unknown) {
    super(code, message, 409, details);
  }
}

interface PostgresErrorLike {
  code?: string;
  message?: string;
  cause?: PostgresErrorLike;
}

export function mapPostgresError(err: unknown): AppError | null {
  if (!err || typeof err !== 'object') return null;

  const pgErr = err as PostgresErrorLike;
  const code = pgErr.code ?? pgErr.cause?.code;

  switch (code) {
    case '23505':
      return new ConflictError('A record with that value already exists', 'UNIQUE_VIOLATION');
    case '23503':
      return new BadRequestError('Referenced record does not exist', 'FOREIGN_KEY_VIOLATION');
    case '22P02':
      return new BadRequestError('Invalid input syntax', 'INVALID_SYNTAX');
    default:
      return null;
  }
}
