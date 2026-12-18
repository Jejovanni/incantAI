import type { NextFunction, Request, Response } from 'express';
import { ZodError, type z } from 'zod';

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    details?: unknown
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class ConfigurationError extends AppError {
  constructor(message: string) {
    super(message, 503, 'ENGINE_NOT_CONFIGURED');
  }
}

export class UpstreamAiError extends AppError {
  constructor(message: string, statusCode = 502, details?: unknown) {
    super(message, statusCode, 'UPSTREAM_AI_ERROR', details);
  }
}

export class InvalidAiResponseError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 502, 'INVALID_AI_RESPONSE', details);
  }
}

export function parseRequestBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body ?? {});
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    throw new ValidationError(
      firstIssue?.message || 'Invalid request payload.',
      result.error.issues
    );
  }
  return result.data;
}

export function handleRouteError(
  error: unknown,
  res: Response,
  fallbackMessage: string
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: error.message,
      code: error.code,
      ...(error.details !== undefined ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: error.issues[0]?.message || 'Invalid request payload.',
      code: 'VALIDATION_ERROR',
      details: error.issues,
    });
    return;
  }

  const message =
    error instanceof Error && error.message ? error.message : fallbackMessage;
  res.status(500).json({
    error: message,
    code: 'INTERNAL_ERROR',
  });
}

export function jsonSyntaxErrorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({
      error: 'Invalid JSON request body.',
      code: 'INVALID_JSON',
    });
    return;
  }
  next(error);
}
