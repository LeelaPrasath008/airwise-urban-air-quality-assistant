import type { NextFunction, Request, Response } from 'express';

interface HttpErrorShape {
  status?: number;
  type?: string;
}

function isHttpErrorShape(err: unknown): err is HttpErrorShape {
  return typeof err === 'object' && err !== null;
}

/**
 * 404 handler for unknown API routes.
 */
export function apiNotFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'API endpoint not found.' });
}

/**
 * Centralized error handler — never leaks stack traces or secrets to clients.
 */
export function apiErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (isHttpErrorShape(err) && (err.type === 'entity.too.large' || err.status === 413)) {
    res.status(413).json({ error: 'Request payload exceeds the 32 KB limit.' });
    return;
  }
  if (err instanceof SyntaxError && isHttpErrorShape(err) && err.status === 400) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }
  res.status(500).json({
    error: 'An unexpected server error occurred. Please try again shortly.',
  });
}
