import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';
import { Role } from '../types/auth';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized('Tidak terautentikasi'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        AppError.forbidden('Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini'),
      );
    }

    next();
  };
};