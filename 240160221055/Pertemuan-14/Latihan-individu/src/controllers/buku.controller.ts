import type { Request, Response, NextFunction } from "express";
import {
  getAllBuku,
  getBukuById,
  createBuku,
  updateBuku,
  deleteBuku,
} from "../services/buku.service.js";
import {
  isNonEmptyString,
  isStringInLength,
  isNonNegativeInteger,
  isValidYear,
  LIMITS,
} from "../middleware/validate.middleware.js";
import {
  notFound,
  validationError,
  forbidden,
} from "../errors/app-error.js";

const parsePositiveId = (value: unknown): number | null => {
  if (typeof value !== "string") {
    return null;
  }
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    return null;
  }
  return id;
};

// GET semua buku
export const getBuku = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query: {
      judul?: string;
      penulis?: string;
      stok?: string;
    } = {};

    if (req.query.judul !== undefined) {
      if (
        typeof req.query.judul !== "string" ||
        req.query.judul.length > LIMITS.JUDUL_MAX
      ) {
        throw validationError(`Parameter judul maks ${LIMITS.JUDUL_MAX} karakter`);
      }
      const trimmedJudul = req.query.judul.trim();
      if (trimmedJudul !== "") {
        query.judul = trimmedJudul;
      }
    }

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
      throw validationError("ID harus berupa angka positif");
    }

    const buku = await getBukuById(id);

    if (!buku) {
      throw notFound(`Buku dengan ID ${id} tidak ditemukan`);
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
    const { judul, penulis, tahun, stok, penerbit } = req.body;

    if (!isNonEmptyString(judul)) {
      throw validationError("Judul buku wajib diisi dan tidak boleh kosong");
    }
    if (!isStringInLength(judul, LIMITS.JUDUL_MIN, LIMITS.JUDUL_MAX)) {
      throw validationError(`Judul buku harus antara ${LIMITS.JUDUL_MIN}–${LIMITS.JUDUL_MAX} karakter`);
    }

    if (!isNonEmptyString(penulis)) {
      throw validationError("Penulis buku wajib diisi dan tidak boleh kosong");
    }
    if (!isStringInLength(penulis, LIMITS.PENULIS_MIN, LIMITS.PENULIS_MAX)) {
      throw validationError(`Penulis buku harus antara ${LIMITS.PENULIS_MIN}–${LIMITS.PENULIS_MAX} karakter`);
    }

    if (!isValidYear(tahun)) {
      throw validationError(`Tahun terbit harus integer antara ${LIMITS.TAHUN_MIN} dan ${LIMITS.TAHUN_MAX}`);
    }

    if (stok !== undefined && !isNonNegativeInteger(stok)) {
      throw validationError("Stok harus berupa integer tidak negatif (>= 0)");
    }

    if (penerbit !== undefined && penerbit !== null) {
      if (!isNonEmptyString(penerbit)) {
        throw validationError("Penerbit buku tidak boleh kosong jika disertakan");
      }
      if (!isStringInLength(penerbit, LIMITS.PENERBIT_MIN, LIMITS.PENERBIT_MAX)) {
        throw validationError(
          `Penerbit buku harus antara ${LIMITS.PENERBIT_MIN}–${LIMITS.PENERBIT_MAX} karakter`
        );
      }
    }

    const bukuBaru = await createBuku({
      judul: judul.trim(),
      penulis: penulis.trim(),
      tahun,
      stok: stok !== undefined ? stok : 0,
      ...(typeof penerbit === "string" ? { penerbit: penerbit.trim() } : {}),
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
      throw validationError("ID harus berupa angka positif");
    }

    const { judul, penulis, tahun, stok, penerbit } = req.body;

    if (
      judul === undefined &&
      penulis === undefined &&
      tahun === undefined &&
      stok === undefined &&
      penerbit === undefined
    ) {
      throw validationError(
        "Minimal satu field (judul, penulis, tahun, stok, penerbit) harus disertakan"
      );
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
      penerbit?: string | null;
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
      if (!isNonNegativeInteger(stok)) {
        throw validationError("Stok harus berupa integer tidak negatif (>= 0)");
      }
      updateData.stok = stok;
    }

    if (penerbit !== undefined) {
      if (penerbit === null) {
        updateData.penerbit = null;
      } else {
        if (!isNonEmptyString(penerbit)) {
          throw validationError("Penerbit buku tidak boleh kosong");
        }
        if (!isStringInLength(penerbit, LIMITS.PENERBIT_MIN, LIMITS.PENERBIT_MAX)) {
          throw validationError(
            `Penerbit buku harus antara ${LIMITS.PENERBIT_MIN}–${LIMITS.PENERBIT_MAX} karakter`
          );
        }
        updateData.penerbit = penerbit.trim();
      }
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
      throw validationError("ID harus berupa angka positif");
    }

    const existing = await getBukuById(id);
    if (!existing) {
      throw notFound(`Buku dengan ID ${id} tidak ditemukan`);
    }

    await deleteBuku(id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
