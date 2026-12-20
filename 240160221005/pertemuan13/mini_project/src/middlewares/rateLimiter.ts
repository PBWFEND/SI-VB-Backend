import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

const limiterHandler = (message: string) => (
  _req: Request,
  _res: Response,
  next: NextFunction,
) => {
  next(AppError.rateLimited(message));
};

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  handler: limiterHandler('Terlalu banyak permintaan dari IP ini, silakan coba lagi nanti.'),
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  handler: limiterHandler('Terlalu banyak percobaan autentikasi. Silakan coba lagi setelah 15 menit.'),
  standardHeaders: true,
  legacyHeaders: false,
});