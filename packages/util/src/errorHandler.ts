import type { Request, Response, NextFunction } from 'express';
import { AppError } from '@peacekeepers/types';
import { createLogger } from './logger.ts';

const logger = createLogger({ module: 'errorHandler' });

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error({ err }, 'unexpected operational error');
    }
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  logger.error({ err }, 'unhandled error');
  res.status(500).json({ error: 'Internal server error' });
};
