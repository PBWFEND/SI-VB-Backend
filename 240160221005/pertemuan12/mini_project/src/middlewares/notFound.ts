import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

export const notFound = (req: Request, _res: Response, next: NextFunction) => {
  next(
    AppError.notFound(`Route ${req.method} ${req.originalUrl} tidak ditemukan`),
  );
};