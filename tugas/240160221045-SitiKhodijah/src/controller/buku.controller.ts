import type { Request, Response, NextFunction } from "express";
import * as BukuService from "../service/buku.service.js";
import { createError } from "../errors/app-error.js";

export const getAllBuku = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const buku = await BukuService.getAllBuku();
    return res.status(200).json({ success: true, data: buku });
  } catch (error) {
    return next(error);
  }
};

export const getBukuById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return next(createError.validation("ID buku tidak valid."));
    }

    const buku = await BukuService.getBukuById(id);

    if (!buku) {
      return next(createError.notFound("Buku tidak ditemukan."));
    }

    return res.status(200).json({ success: true, data: buku });
  } catch (error) {
    return next(error);
  }
};

export const createBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { judul, penulis, tahun, stok } = req.body ?? {};

    if (typeof judul !== "string" || judul.trim().length < 3) {
      return next(createError.validation("Judul minimal 3 karakter."));
    }

    if (
      typeof penulis !== "string" || !penulis.trim() ||
      !Number.isInteger(tahun) || tahun < 1 ||
      !Number.isInteger(stok) || stok < 0
    ) {
      return next(createError.validation("Data buku tidak valid."));
    }

    const buku = await BukuService.createBuku({
      judul: judul.trim(),
      penulis: penulis.trim(),
      tahun,
      stok,
    });

    return res.status(201).json({ success: true, data: buku });
  } catch (error) {
    return next(error);
  }
};

export const updateBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);
    const { judul, penulis, tahun, stok } = req.body ?? {};

    if (!Number.isInteger(id) || id < 1) {
      return next(createError.validation("ID buku tidak valid."));
    }

    const data: {
      judul?: string;
      penulis?: string;
      tahun?: number;
      stok?: number;
    } = {};

    if (judul !== undefined) {
      if (typeof judul !== "string" || judul.trim().length < 3) {
        return next(createError.validation("Judul minimal 3 karakter."));
      }
      data.judul = judul.trim();
    }

    if (penulis !== undefined) {
      if (typeof penulis !== "string" || !penulis.trim()) {
        return next(createError.validation("Penulis tidak valid."));
      }
      data.penulis = penulis.trim();
    }

    if (tahun !== undefined) {
      if (!Number.isInteger(tahun) || tahun < 1) {
        return next(createError.validation("Tahun tidak valid."));
      }
      data.tahun = tahun;
    }

    if (stok !== undefined) {
      if (!Number.isInteger(stok) || stok < 0) {
        return next(createError.validation("Stok tidak valid."));
      }
      data.stok = stok;
    }

    if (Object.keys(data).length === 0) {
      return next(
        createError.validation("Tidak ada data untuk diubah.")
      );
    }

    const existing = await BukuService.getBukuById(id);

    if (!existing) {
      return next(createError.notFound("Buku tidak ditemukan."));
    }

    const buku = await BukuService.updateBuku(id, data);
    return res.status(200).json({ success: true, data: buku });
  } catch (error) {
    return next(error);
  }
};

export const deleteBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return next(createError.validation("ID buku tidak valid."));
    }

    const existing = await BukuService.getBukuById(id);

    if (!existing) {
      return next(createError.notFound("Buku tidak ditemukan."));
    }

    await BukuService.deleteBuku(id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
