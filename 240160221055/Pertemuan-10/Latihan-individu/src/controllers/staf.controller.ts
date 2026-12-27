import type { Request, Response, NextFunction } from "express";
import prisma from "../../client.js";

export const getStafRingkasan = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const [
      totalBuku,
      totalPengguna,
      pinjamanAktif,
      pinjamanSelesai,
      stokMenipis,
    ] = await Promise.all([
      prisma.buku.count(),
      prisma.pengguna.count(),
      prisma.pinjaman.count({ where: { tanggalKembali: null } }),
      prisma.pinjaman.count({ where: { tanggalKembali: { not: null } } }),
      prisma.buku.findMany({
        where: { stok: { lte: 3 } },
        select: {
          id: true,
          judul: true,
          penulis: true,
          stok: true,
        },
        orderBy: [{ stok: "asc" }, { id: "asc" }],
      }),
    ]);

    res.status(200).json({
      message: "Ringkasan operasional staf berhasil diambil",
      data: {
        totalBuku,
        totalPengguna,
        pinjamanAktif,
        pinjamanSelesai,
        stokMenipis,
        diaksesOleh: req.user
          ? {
              id: req.user.sub,
              email: req.user.email,
              role: req.user.role,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
};
