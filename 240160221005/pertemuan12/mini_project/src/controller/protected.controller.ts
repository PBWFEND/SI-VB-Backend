import { Request, Response, NextFunction } from 'express';
import prisma from '../../client';
import { success } from '../utils/response';
import AppError from '../utils/AppError';

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw AppError.unauthorized('Tidak terautentikasi');
    const user = await prisma.user.findUnique({
      where: { id: Number(req.user.sub) },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    if (!user) throw AppError.notFound('User tidak ditemukan');
    return success(res, { statusCode: 200, message: 'Data profil berhasil diambil', data: user });
  } catch (err) {
    next(err);
  }
};

export const getPengguna = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    return success(res, {
      statusCode: 200,
      message: 'Daftar pengguna berhasil diambil (Khusus Dosen)',
      data: users,
    });
  } catch (err) {
    next(err);
  }
};