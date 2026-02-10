import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../../../domain/errors';

const CODE_TO_HTTP: Record<string, number> = {
  VALIDATION_ERROR: 400,
  INVALID_CREDENTIALS: 401,
  USER_NOT_FOUND: 404,
  BREED_NOT_FOUND: 404,
  NOT_FOUND: 404,
  USER_ALREADY_EXISTS: 409,
  EXTERNAL_SERVICE_ERROR: 502,
};

export function errorHandlerMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const code =
    err instanceof DomainError
      ? err.code
      : (err as Error & { code?: string }).code ?? 'INTERNAL_ERROR';
  const status = CODE_TO_HTTP[code] ?? 500;
  const message = err.message || 'Error interno del servidor';

  res.status(status).json({
    success: false,
    error: {
      code,
      message,
      ...(typeof (err as { details?: unknown }).details !== 'undefined' && {
        details: (err as { details: unknown }).details,
      }),
    },
  });
}
