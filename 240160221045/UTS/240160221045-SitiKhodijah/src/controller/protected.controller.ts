import type { Response } from "express";
import { prisma } from "../../client.js";
import type { RequestTerautentikasi } from "../middleware/auth.middleware.js";

// Menampilkan profil pengguna yang sedang login
export async function handlerProfil(
  req: RequestTerautentikasi,
  res: Response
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
      return res.status(404).json({
        success: false,
        message: "Pengguna tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profil berhasil ditampilkan.",
      data: pengguna,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

// Endpoint khusus dosen
export async function handlerDaftarPengguna(
  _req: RequestTerautentikasi,
  res: Response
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
  } catch {
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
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
