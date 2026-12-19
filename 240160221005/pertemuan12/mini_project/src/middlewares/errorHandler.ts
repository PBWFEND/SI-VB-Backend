import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import AppError from '../utils/AppError';
import { error } from '../utils/response';
import { logger } from '../utils/logger';

interface MappedError {
  statusCode: number;
  code: string;
  message: string;
  errors?: unknown;
}

function mapPrismaError(err: unknown): MappedError | null {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        const target = Array.isArray(err.meta?.target)
          ? (err.meta?.target as string[])
          : [String(err.meta?.target ?? 'field')];
        return {
          statusCode: 409,
          code: 'CONFLICT',
          message: 'Data unik sudah ada',
          errors: target.map((field) => ({
            field,
            message: `${field} sudah digunakan`,
          })),
        };
      }
      case 'P2025':
        return { statusCode: 404, code: 'NOT_FOUND', message: 'Resource tidak ditemukan' };
      case 'P2003':
        return { statusCode: 400, code: 'BAD_REQUEST', message: 'Referensi data tidak valid' };
      case 'P2000':
        return { statusCode: 400, code: 'VALIDATION_ERROR', message: 'Nilai input terlalu panjang' };
      case 'P1001':
      case 'P1002':
        return { statusCode: 503, code: 'DATABASE_ERROR', message: 'Database tidak dapat dijangkau' };
      default:
        return { statusCode: 500, code: 'DATABASE_ERROR', message: 'Terjadi kesalahan pada database' };
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return { statusCode: 400, code: 'VALIDATION_ERROR', message: 'Permintaan tidak sesuai skema data' };
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    return { statusCode: 503, code: 'DATABASE_ERROR', message: 'Database belum siap' };
  }

  return null;
}

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // 1. AppError
  if (err instanceof AppError) {
    logger.warn('Operational error', {
      context: 'errorHandler',
      requestId: req.id,
      code: err.code,
      statusCode: err.statusCode,
      message: err.message,
      path: req.originalUrl,
      method: req.method,
    });

    return error(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      errors: err.errors,
    });
  }

  // 2. JSON parse error
  const anyErr = err as { status?: number; type?: string; body?: unknown };
  if (err instanceof SyntaxError && anyErr.status === 400 && 'body' in anyErr) {
    logger.warn('Invalid JSON payload', {
      context: 'errorHandler',
      requestId: req.id,
      path: req.originalUrl,
    });
    return error(res, {
      statusCode: 400,
      code: 'BAD_REQUEST',
      message: 'Format JSON pada request body tidak valid',
    });
  }

  // 3. Prisma errors
  const prismaMapped = mapPrismaError(err);
  if (prismaMapped) {
    logger.error('Database error', {
      context: 'errorHandler',
      requestId: req.id,
      code: prismaMapped.code,
      prismaError: err instanceof Error ? err.message : String(err),
      path: req.originalUrl,
    });

    return error(res, prismaMapped);
  }

  // 4. Unknown error - JANGAN bocorkan detail internal ke client
  logger.error('Unhandled error', {
    context: 'errorHandler',
    requestId: req.id,
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
    path: req.originalUrl,
    method: req.method,
  });

  return error(res, {
    statusCode: 500,
    code: 'INTERNAL_ERROR',
    message: 'Terjadi kesalahan internal pada server.',
  });
};