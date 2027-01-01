import { NextFunction, Request, Response } from "express";
import * as bukuService from "../service/buku.service";

const MIN_PANJANG_JUDUL = 3;

function parseIdPositif(rawId: unknown): number | null {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }
  return id;
}

function isRecordNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  if ("code" in err && (err as { code?: unknown }).code === "P2025") {
    return true;
  }
  if ("statusCode" in err && (err as { statusCode?: unknown }).statusCode === 404) {
    return true;
  }
  return false;
}

export const getAllBuku = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data = await bukuService.getAllBuku();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getBukuById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parseIdPositif(req.params.id);
    if (!id) {
      res.status(400).json({ message: "ID buku tidak valid" });
      return;
    }

    const buku = await bukuService.getBukuById(id);
    if (!buku) {
      res.status(404).json({ message: "Buku tidak ditemukan" });
      return;
    }

    res.json(buku);
  } catch (err) {
    next(err);
  }
};

export const createBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { judul, penulis, penerbit, tahun, stok } = req.body ?? {};

    if (typeof judul !== "string" || judul.trim().length < MIN_PANJANG_JUDUL) {
      res.status(400).json({
        message: `Judul wajib berupa teks minimal ${MIN_PANJANG_JUDUL} karakter`,
      });
      return;
    }

    if (typeof penulis !== "string" || !penulis.trim()) {
      res.status(400).json({
        message: "Penulis wajib diisi",
      });
      return;
    }

    if (
      penerbit !== undefined &&
      penerbit !== null &&
      (typeof penerbit !== "string" || !penerbit.trim())
    ) {
      res.status(400).json({
        message: "Penerbit harus berupa teks yang valid",
      });
      return;
    }

    if (
      tahun !== undefined &&
      tahun !== null &&
      (!Number.isInteger(tahun) ||
        tahun < 1 ||
        tahun > new Date().getFullYear())
    ) {
      res.status(400).json({
        message: "Tahun harus berupa bilangan bulat yang valid",
      });
      return;
    }

    if (stok !== undefined && (!Number.isInteger(stok) || stok < 0)) {
      res.status(400).json({
        message: "Stok harus berupa bilangan bulat dan tidak boleh negatif",
      });
      return;
    }

    const buku = await bukuService.createBuku({
      judul: judul.trim(),
      penulis: penulis.trim(),
      ...(typeof penerbit === "string" ? { penerbit: penerbit.trim() } : {}),
      tahun,
      stok,
    });

    res.status(201).json(buku);
  } catch (err) {
    next(err);
  }
};

export const updateBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parseIdPositif(req.params.id);
    if (!id) {
      res.status(400).json({ message: "ID buku tidak valid" });
      return;
    }

    const { judul, penulis, penerbit, tahun, stok } = req.body ?? {};
    const payloadUpdate: Record<string, unknown> = {};

    if (judul !== undefined) {
      if (typeof judul !== "string" || judul.trim().length < MIN_PANJANG_JUDUL) {
        res.status(400).json({
          message: `Judul wajib berupa teks minimal ${MIN_PANJANG_JUDUL} karakter`,
        });
        return;
      }
      payloadUpdate.judul = judul.trim();
    }

    if (penulis !== undefined) {
      if (typeof penulis !== "string" || !penulis.trim()) {
        res.status(400).json({ message: "Penulis tidak boleh kosong" });
        return;
      }
      payloadUpdate.penulis = penulis.trim();
    }

    if (penerbit !== undefined && penerbit !== null) {
      if (typeof penerbit !== "string" || !penerbit.trim()) {
        res.status(400).json({ message: "Penerbit harus berupa teks yang valid" });
        return;
      }
      payloadUpdate.penerbit = penerbit.trim();
    }

    if (tahun !== undefined && tahun !== null) {
      if (
        !Number.isInteger(tahun) ||
        tahun < 1 ||
        tahun > new Date().getFullYear()
      ) {
        res.status(400).json({
          message: "Tahun harus berupa bilangan bulat yang valid",
        });
        return;
      }
      payloadUpdate.tahun = tahun;
    }

    if (stok !== undefined) {
      if (!Number.isInteger(stok) || stok < 0) {
        res.status(400).json({
          message: "Stok harus berupa bilangan bulat dan tidak boleh negatif",
        });
        return;
      }
      payloadUpdate.stok = stok;
    }

    if (Object.keys(payloadUpdate).length === 0) {
      res.status(400).json({ message: "Tidak ada data yang diperbarui" });
      return;
    }

    const buku = await bukuService.updateBuku(id, payloadUpdate);
    res.json(buku);
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      res.status(404).json({ message: "Buku tidak ditemukan" });
      return;
    }
    next(err);
  }
};

export const deleteBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parseIdPositif(req.params.id);
    if (!id) {
      res.status(400).json({ message: "ID buku tidak valid" });
      return;
    }

    await bukuService.deleteBuku(id);
    res.json({ message: "Buku berhasil dihapus" });
  } catch (err) {
    if (isRecordNotFoundError(err)) {
      res.status(404).json({ message: "Buku tidak ditemukan" });
      return;
    }
    next(err);
  }
};