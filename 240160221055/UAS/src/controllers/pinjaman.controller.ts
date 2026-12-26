import type { Request, Response, NextFunction } from "express";
import {
  getAllPinjaman,
  createPinjaman,
  returnPinjaman,
} from "../services/pinjaman.service.js";
import {
  isPlainObject,
  isPositiveInteger,
  parsePositiveId,
} from "../middleware/validate.middleware.js";
import {
  validationError,
  unauthorized,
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
      throw validationError("Parameter status harus berupa 'aktif' atau 'selesai'", {
        field: "status",
        allowed: ["aktif", "selesai"],
      });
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
    if (!isPlainObject(req.body)) {
      throw validationError("Body permintaan harus berupa objek JSON", {
        field: "body",
        rule: "object",
      });
    }

    const { bukuId } = req.body;
    const penggunaId = res.locals.user?.id;

    if (!isPositiveInteger(bukuId)) {
      throw validationError("bukuId harus berupa angka positif", {
        field: "bukuId",
        rule: "positive_integer",
      });
    }

    if (!isPositiveInteger(penggunaId)) {
      throw unauthorized("Identitas pengguna tidak valid");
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

// PATCH /pinjaman/:id/kembali — khusus staf
export const returnPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parsePositiveId(req.params.id);

    if (id === null) {
      throw validationError("ID pinjaman harus berupa angka positif", {
        field: "id",
        rule: "positive_integer",
      });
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
