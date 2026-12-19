import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';
import { Role } from '../types/auth';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, 'Tidak terautentikasi'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini')
      );
    }

    next();
  };
};