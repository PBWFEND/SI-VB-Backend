import { Request, Response, NextFunction } from 'express';
import * as service from '../service/auth.service';
import { success } from '../utils/response';
import { RegisterInput, LoginInput } from '../types/auth';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.register(req.body as RegisterInput);
    res.setHeader('Location', `/auth/users/${result.user.id}`);
    return success(res, { statusCode: 201, message: 'Registrasi berhasil', data: result });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await service.login(req.body as LoginInput);
    return success(res, { statusCode: 200, message: 'Login berhasil', data: result });
  } catch (err) {
    next(err);
  }
};