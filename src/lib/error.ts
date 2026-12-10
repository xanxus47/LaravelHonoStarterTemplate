import type { ContentfulStatusCode } from 'hono/utils/http-status';

export class AppError extends Error {
  public readonly status: ContentfulStatusCode;
  public readonly code: string;

  constructor(
    code: string,
    message: string,
    status: ContentfulStatusCode = 400
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Invalid request', code = 'BAD_REQUEST') {
    super(code, message, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized', code = 'UNAUTHORIZED') {
    super(code, message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden', code = 'FORBIDDEN') {
    super(code, message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', code = 'RESOURCE_NOT_FOUND') {
    super(code, message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists', code = 'CONFLICT') {
    super(code, message, 409);
  }
}

interface PostgresErrorLike {
  code?: string;
  message?: string;
}

export function mapPostgresError(err: unknown): AppError | null {
  if (!err || typeof err !== 'object') return null;

  const pgErr = err as PostgresErrorLike;
  switch (pgErr.code) {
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
