import { Request, Response, NextFunction } from 'express';
import prisma from '../../client';
import { success } from '../utils/response';
import ApiError from '../utils/ApiError';

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new ApiError(401, 'Tidak terautentikasi');
    const user = await prisma.user.findUnique({
      where: { id: Number(req.user.sub) },
      select: { id: true, email: true, name: true, role: true, createdAt: true }, // Sanitasi data sensitif
    });
    if (!user) throw new ApiError(404, 'User tidak ditemukan');
    return success(res, { statusCode: 200, message: 'Data profil berhasil diambil', data: user });
  } catch (err) { next(err); }
};

export const getPengguna = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true }, // Sanitasi data sensitif
    });
    return success(res, { statusCode: 200, message: 'Daftar pengguna berhasil diambil (Khusus Dosen)', data: users });
  } catch (err) { next(err); }
};