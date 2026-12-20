import { Request, Response, NextFunction } from 'express';
import * as service from '../service/auth.service';
import { success, error } from '../utils/response';
import { RegisterInput, LoginInput } from '../types/auth';
import { FieldError } from '../utils/ApiError';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.register(req.body as RegisterInput);
    res.setHeader('Location', `/auth/users/${result.user.id}`);
    // Register POST: 201 Created
    return success(res, { statusCode: 201, message: 'Registrasi berhasil', data: result });
  } catch (err: any) {
    if (err?.code === 'P2002') {
      const target = String(err?.meta?.target);
      let message = 'Data sudah terdaftar';
      const fieldErrors: FieldError[] = [];
      if (target.includes('email')) {
        message = 'Email sudah terdaftar';
        fieldErrors.push({ field: 'email', message: 'email sudah digunakan' });
      }
      return error(res, { statusCode: 409, message, errors: fieldErrors });
    }
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.login(req.body as LoginInput);
    // Login POST: 200 OK
    return success(res, { statusCode: 200, message: 'Login berhasil', data: result });
  } catch (err) { 
    next(err); 
  }
};