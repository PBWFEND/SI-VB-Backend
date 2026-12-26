import type { Request, Response, NextFunction } from "express";
import {
  getAllBuku,
  getBukuById,
  createBuku,
  updateBuku,
  deleteBuku,
} from "../services/buku.service.js";
import {
  isPlainObject,
  parsePositiveId,
  isNonEmptyString,
  isStringInLength,
  isNonNegativeInteger,
  isValidYear,
  LIMITS,
} from "../middleware/validate.middleware.js";
import {
  notFound,
  validationError,
} from "../errors/app-error.js";

// GET semua buku
export const getBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query: {
      penulis?: string;
      stok?: string;
    } = {};

    if (req.query.penulis !== undefined) {
      if (
        typeof req.query.penulis !== "string" ||
        req.query.penulis.length > LIMITS.PENULIS_MAX
      ) {
        throw validationError(`Parameter penulis maks ${LIMITS.PENULIS_MAX} karakter`);
      }
      query.penulis = req.query.penulis;
    }

    if (req.query.stok !== undefined) {
      if (
        typeof req.query.stok !== "string" ||
        !["tersedia", "habis"].includes(req.query.stok)
      ) {
        throw validationError("Parameter stok harus berupa 'tersedia' atau 'habis'");
      }
      query.stok = req.query.stok;
    }

    const buku = await getAllBuku(query);

    res.status(200).json({
      status: "success",
      message: "Data buku berhasil diambil",
      data: buku,
    });
  } catch (error) {
    next(error);
  }
};

// GET buku berdasarkan ID (Memakai AppError NOT_FOUND)
export const getBukuByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parsePositiveId(req.params.id);

    if (id === null) {
      throw validationError("ID harus berupa angka positif", {
        field: "id",
        rule: "positive_integer",
      });
    }

    const buku = await getBukuById(id);

    if (!buku) {
      throw notFound(`Buku dengan ID ${id} tidak ditemukan`, {
        resource: "buku",
        id,
      });
    }

    res.status(200).json({
      status: "success",
      message: "Data buku berhasil diambil",
      data: buku,
    });
  } catch (error) {
    next(error);
  }
};

// POST menambahkan buku
export const createBukuController = async (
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

    const { judul, penulis, tahun, stok } = req.body;

    if (!isNonEmptyString(judul)) {
      throw validationError("Judul buku wajib diisi dan tidak boleh kosong", {
        field: "judul",
        rule: "required",
      });
    }
    if (!isStringInLength(judul, LIMITS.JUDUL_MIN, LIMITS.JUDUL_MAX)) {
      throw validationError(`Judul buku harus antara ${LIMITS.JUDUL_MIN}–${LIMITS.JUDUL_MAX} karakter`, {
        field: "judul",
        min: LIMITS.JUDUL_MIN,
        max: LIMITS.JUDUL_MAX,
      });
    }

    if (!isNonEmptyString(penulis)) {
      throw validationError("Penulis buku wajib diisi dan tidak boleh kosong", {
        field: "penulis",
        rule: "required",
      });
    }
    if (!isStringInLength(penulis, LIMITS.PENULIS_MIN, LIMITS.PENULIS_MAX)) {
      throw validationError(`Penulis buku harus antara ${LIMITS.PENULIS_MIN}–${LIMITS.PENULIS_MAX} karakter`, {
        field: "penulis",
        min: LIMITS.PENULIS_MIN,
        max: LIMITS.PENULIS_MAX,
      });
    }

    if (!isValidYear(tahun)) {
      throw validationError(`Tahun terbit harus integer antara ${LIMITS.TAHUN_MIN} dan ${LIMITS.TAHUN_MAX}`, {
        field: "tahun",
        min: LIMITS.TAHUN_MIN,
        max: LIMITS.TAHUN_MAX,
      });
    }

    if (stok !== undefined && (!isNonNegativeInteger(stok) || stok > LIMITS.STOK_MAX)) {
      throw validationError(`Stok harus berupa integer antara 0 dan ${LIMITS.STOK_MAX}`, {
        field: "stok",
        min: 0,
        max: LIMITS.STOK_MAX,
      });
    }

    const bukuBaru = await createBuku({
      judul: judul.trim(),
      penulis: penulis.trim(),
      tahun,
      stok: stok !== undefined ? stok : 0,
    });

    res.status(201).json({
      status: "success",
      message: "Buku berhasil ditambahkan",
      data: bukuBaru,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH memperbarui data buku
export const updateBukuController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parsePositiveId(req.params.id);

    if (id === null) {
      throw validationError("ID harus berupa angka positif", {
        field: "id",
        rule: "positive_integer",
      });
    }

    if (!isPlainObject(req.body)) {
      throw validationError("Body permintaan harus berupa objek JSON", {
        field: "body",
        rule: "object",
      });
    }

    const { judul, penulis, tahun, stok } = req.body;

    if (
      judul === undefined &&
      penulis === undefined &&
      tahun === undefined &&
      stok === undefined
    ) {
      throw validationError("Minimal satu field (judul, penulis, tahun, stok) harus disertakan");
    }

    const existing = await getBukuById(id);
    if (!existing) {
      throw notFound(`Buku dengan ID ${id} tidak ditemukan`);
    }

    const updateData: {
      judul?: string;
      penulis?: string;
      tahun?: number;
      stok?: number;
    } = {};

    if (judul !== undefined) {
      if (!isNonEmptyString(judul)) {
        throw validationError("Judul buku tidak boleh kosong");
      }
      if (!isStringInLength(judul, LIMITS.JUDUL_MIN, LIMITS.JUDUL_MAX)) {
        throw validationError(`Judul buku harus antara ${LIMITS.JUDUL_MIN}–${LIMITS.JUDUL_MAX} karakter`);
      }
      updateData.judul = judul.trim();
    }

    if (penulis !== undefined) {
      if (!isNonEmptyString(penulis)) {
        throw validationError("Penulis buku tidak boleh kosong");
      }
      if (!isStringInLength(penulis, LIMITS.PENULIS_MIN, LIMITS.PENULIS_MAX)) {
        throw validationError(`Penulis buku harus antara ${LIMITS.PENULIS_MIN}–${LIMITS.PENULIS_MAX} karakter`);
      }
      updateData.penulis = penulis.trim();
    }

    if (tahun !== undefined) {
      if (!isValidYear(tahun)) {
        throw validationError(`Tahun terbit harus integer antara ${LIMITS.TAHUN_MIN} dan ${LIMITS.TAHUN_MAX}`);
      }
      updateData.tahun = tahun;
    }

    if (stok !== undefined) {
      if (!isNonNegativeInteger(stok) || stok > LIMITS.STOK_MAX) {
        throw validationError(`Stok harus berupa integer antara 0 dan ${LIMITS.STOK_MAX}`, {
          field: "stok",
          min: 0,
          max: LIMITS.STOK_MAX,
        });
      }
      updateData.stok = stok;
    }

    const bukuUpdated = await updateBuku(id, updateData);

    res.status(200).json({
      status: "success",
      message: "Data buku berhasil diperbarui",
      data: bukuUpdated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE menghapus buku
export const deleteBukuController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = parsePositiveId(req.params.id);

    if (id === null) {
      throw validationError("ID harus berupa angka positif", {
        field: "id",
        rule: "positive_integer",
      });
    }

    const existing = await getBukuById(id);
    if (!existing) {
      throw notFound(`Buku dengan ID ${id} tidak ditemukan`, {
        resource: "buku",
        id,
      });
    }

    await deleteBuku(id);

    res.status(200).json({
      status: "success",
      message: `Buku dengan ID ${id} berhasil dihapus`,
    });
  } catch (error) {
    next(error);
  }
};
