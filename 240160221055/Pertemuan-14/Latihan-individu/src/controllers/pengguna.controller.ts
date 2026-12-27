import type { Request, Response, NextFunction } from "express";
import {
  getAllPengguna,
  getPenggunaByEmail,
  createPengguna,
} from "../services/pengguna.service.js";
import {
  isNonEmptyString,
  isStringInLength,
  isValidEmail,
  LIMITS,
} from "../middleware/validate.middleware.js";
import {
  validationError,
  conflict,
} from "../errors/app-error.js";

// GET /pengguna — khusus staf
export const getPengguna = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const pengguna = await getAllPengguna();

    res.status(200).json({
      status: "success",
      message: "Data pengguna berhasil diambil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

// POST /staf/pengguna — khusus staf (tambah pengguna)
export const createPenggunaController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { nama, email } = req.body;

    if (!isNonEmptyString(nama)) {
      throw validationError("Nama wajib diisi dan tidak boleh kosong");
    }
    if (!isStringInLength(nama, LIMITS.NAMA_MIN, LIMITS.NAMA_MAX)) {
      throw validationError(`Nama harus antara ${LIMITS.NAMA_MIN}–${LIMITS.NAMA_MAX} karakter`);
    }

    if (!isNonEmptyString(email)) {
      throw validationError("Email wajib diisi dan tidak boleh kosong");
    }

    const emailBersih = email.trim().toLowerCase();

    if (emailBersih.length > LIMITS.EMAIL_MAX) {
      throw validationError(`Email maks ${LIMITS.EMAIL_MAX} karakter`);
    }

    if (!isValidEmail(emailBersih)) {
      throw validationError("Format email tidak valid");
    }

    const penggunaLama = await getPenggunaByEmail(emailBersih);
    if (penggunaLama) {
      throw conflict("Email sudah terdaftar");
    }

    const pengguna = await createPengguna({
      nama: nama.trim(),
      email: emailBersih,
    });

    res.status(201).json({
      status: "success",
      message: "Pengguna berhasil ditambahkan",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};
