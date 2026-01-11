import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error:', err);

  const response: Record<string, unknown> = {
    error: {
      code: 'INTERNAL_ERROR',
      message: config.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : err.message,
      timestamp: new Date().toISOString(),
    },
  };

  if (config.NODE_ENV !== 'production') {
    (response.error as Record<string, unknown>).stack = err.stack;
  }

  res.status(500).json(response);
};
