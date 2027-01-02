import type { Response, NextFunction } from "express";
import { prisma } from "../../client.js";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.js";
import { createError } from "../errors/app-error.js";

// Menampilkan profil pengguna yang sedang login
export async function handlerProfil(
  req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  try {
    const pengguna = await prisma.pengguna.findUnique({
      where: { id: req.pengguna!.sub },
      select: {
        id: true,
        nama: true,
        nim: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!pengguna) {
      return next(createError.notFound("Pengguna tidak ditemukan."));
    }

    return res.status(200).json({
      success: true,
      message: "Profil berhasil ditampilkan.",
      data: pengguna,
    });
  } catch (error) {
    return next(error);
  }
}

// Endpoint khusus dosen
export async function handlerDaftarPengguna(
  _req: RequestTerautentikasi,
  res: Response,
  next: NextFunction
) {
  try {
    const pengguna = await prisma.pengguna.findMany({
      select: {
        id: true,
        nama: true,
        nim: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Daftar pengguna berhasil ditampilkan.",
      data: pengguna,
    });
  } catch (error) {
    return next(error);
  }
}

// Endpoint khusus staf
export async function handlerStaf(
  req: RequestTerautentikasi,
  res: Response
) {
  return res.status(200).json({
    success: true,
    message: "Selamat datang di halaman khusus staf.",
    data: {
      id: req.pengguna!.sub,
      role: req.pengguna!.role,
    },
  });
}
