import type { Request, Response, NextFunction } from "express";
import prisma from "../../client.js";
import {
  getAllPinjaman,
  getPinjamanById,
  createPinjaman,
  returnPinjaman,
} from "../services/pinjaman.service.js";
import {
  isPositiveInteger,
} from "../middleware/validate.middleware.js";
import {
  notFound,
  validationError,
  unauthorized,
  conflict,
} from "../errors/app-error.js";

// GET /pinjaman — khusus staf
export const getPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const status = req.query.status;

    if (
      status !== undefined &&
      (typeof status !== "string" || !["aktif", "selesai"].includes(status))
    ) {
      throw validationError("Parameter status harus berupa 'aktif' atau 'selesai'");
    }

    const pinjaman = await getAllPinjaman(
      typeof status === "string" ? status : undefined
    );

    res.status(200).json({
      status: "success",
      message: "Data pinjaman berhasil diambil",
      data: pinjaman,
    });
  } catch (error) {
    next(error);
  }
};

// POST /pinjaman — pengguna dan staf
export const createPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { bukuId } = req.body;
    const penggunaId = res.locals.user?.id;

    if (!isPositiveInteger(bukuId)) {
      throw validationError("bukuId harus berupa angka positif");
    }

    if (!isPositiveInteger(penggunaId)) {
      throw unauthorized("Identitas pengguna tidak valid");
    }

    const buku = await prisma.buku.findUnique({
      where: { id: bukuId },
      select: { id: true, stok: true },
    });

    if (!buku) {
      throw notFound("Buku tidak ditemukan");
    }

    const pengguna = await prisma.pengguna.findUnique({
      where: { id: penggunaId },
      select: { id: true },
    });

    if (!pengguna) {
      throw notFound("Pengguna tidak ditemukan");
    }

    if (buku.stok <= 0) {
      throw conflict("Konflik stok: buku tidak tersedia untuk dipinjam");
    }

    const pinjaman = await createPinjaman(bukuId, penggunaId);

    res.status(201).json({
      status: "success",
      message: "Peminjaman berhasil dicatat",
      data: pinjaman,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /pinjaman/:id/kembali — pengguna dan staf
export const returnPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!isPositiveInteger(id)) {
      throw validationError("ID pinjaman harus berupa angka positif");
    }

    const existing = await getPinjamanById(id);
    if (!existing) {
      throw notFound("Data pinjaman tidak ditemukan");
    }

    if (existing.tanggalKembali !== null) {
      throw conflict("Buku sudah dikembalikan sebelumnya");
    }

    const pinjaman = await returnPinjaman(id);

    res.status(200).json({
      status: "success",
      message: "Buku berhasil dikembalikan",
      data: pinjaman,
    });
  } catch (error) {
    next(error);
  }
};
