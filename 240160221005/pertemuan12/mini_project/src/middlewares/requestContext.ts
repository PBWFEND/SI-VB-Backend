import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { logger } from '../utils/logger';

export const requestContext = (req: Request, res: Response, next: NextFunction) => {
  const incomingId = req.header('x-request-id');
  req.id = incomingId && incomingId.trim().length > 0 ? incomingId.trim() : crypto.randomUUID();
  res.setHeader('X-Request-Id', req.id);

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    logger.info('HTTP request completed', {
      context: 'http',
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.sub,
    });
  });

  next();
};