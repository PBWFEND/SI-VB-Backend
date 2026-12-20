import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';
import { error } from '../utils/response';

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ApiError) {
    return error(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  const anyErr = err as any;

  if (anyErr?.code === 'P2025') {
    return error(res, { statusCode: 404, message: 'Resource tidak ditemukan' });
  }
  if (anyErr?.code === 'P2002') {
    return error(res, { statusCode: 409, message: 'Data unik sudah ada' });
  }
  if (err instanceof SyntaxError && anyErr.status === 400 && 'body' in anyErr) {
    return error(res, { statusCode: 400, message: 'Format JSON pada request body tidak valid' });
  }

  // Log asli ke terminal, JANGAN kirim ke client
  console.error('[INTERNAL SERVER ERROR]', err);

  return error(res, {
    statusCode: 500,
    message: 'Terjadi kesalahan internal pada server.',
  });
};