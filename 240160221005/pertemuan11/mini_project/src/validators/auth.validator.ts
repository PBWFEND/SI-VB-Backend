import { Request, Response, NextFunction } from 'express';
import ApiError, { FieldError } from '../utils/ApiError';

const isPlainObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmail = (v: unknown, errors: FieldError[]) => {
  if (typeof v !== 'string' || v.trim().length === 0) { errors.push({ field: 'email', message: 'email wajib berupa string tidak kosong' }); return; }
  const t = v.trim();
  if (t.length > 254) errors.push({ field: 'email', message: `email maksimal 254 karakter` });
  else if (!EMAIL_RE.test(t)) errors.push({ field: 'email', message: 'format email tidak valid' });
};

const validatePassword = (v: unknown, errors: FieldError[]) => {
  if (typeof v !== 'string') { errors.push({ field: 'password', message: 'password wajib berupa string' }); return; }
  if (v.length < 8) errors.push({ field: 'password', message: `password minimal 8 karakter` });
  else if (v.length > 100) errors.push({ field: 'password', message: `password maksimal 100 karakter` });
};

export const validateRegister = (req: Request, _res: Response, next: NextFunction) => {
  const errors: FieldError[] = [];
  const body = req.body;
  if (!isPlainObject(body)) return next(new ApiError(400, 'Validasi input gagal', [{ field: 'body', message: 'body wajib berupa objek JSON' }]));
  
  // Keamanan: Role tidak diizinkan diinput oleh publik
  const allowed = new Set(['email', 'password', 'name']);
  const unknown = Object.keys(body).filter((k) => !allowed.has(k));
  if (unknown.length) errors.push({ field: unknown.join(','), message: `field tidak dikenali: ${unknown.join(', ')}` });
  
  validateEmail(body.email, errors);
  validatePassword(body.password, errors);
  if (errors.length) return next(new ApiError(400, 'Validasi input gagal', errors));
  next();
};

export const validateLogin = (req: Request, _res: Response, next: NextFunction) => {
  const errors: FieldError[] = [];
  const body = req.body;
  if (!isPlainObject(body)) return next(new ApiError(400, 'Validasi input gagal', [{ field: 'body', message: 'body wajib berupa objek JSON' }]));
  
  const allowed = new Set(['email', 'password']);
  const unknown = Object.keys(body).filter((k) => !allowed.has(k));
  if (unknown.length) errors.push({ field: unknown.join(','), message: `field tidak dikenali: ${unknown.join(', ')}` });
  
  validateEmail(body.email, errors);
  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push({ field: 'password', message: 'password wajib diisi' });
  }
  
  if (errors.length) return next(new ApiError(400, 'Validasi input gagal', errors));
  next();
};