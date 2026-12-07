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

// ============================================================
// GET /pengguna — khusus staf
// (Tidak ada query param — tidak perlu validasi tambahan)
// ============================================================
export const getPengguna = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const pengguna = await getAllPengguna();

    res.status(200).json({
      message: "Data pengguna berhasil diambil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /staf/pengguna — khusus staf (tambah pengguna manual)
// Body:
//   - nama : string, 2–100 karakter (wajib)
//   - email: string, format valid, maks 254 karakter (wajib)
// ============================================================
export const createPenggunaController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { nama, email } = req.body;

    // ── nama ─────────────────────────────────────────────────
    if (!isNonEmptyString(nama)) {
      res.status(400).json({ message: "Nama wajib diisi dan tidak boleh kosong" });
      return;
    }
    if (!isStringInLength(nama, LIMITS.NAMA_MIN, LIMITS.NAMA_MAX)) {
      res.status(400).json({
        message: `Nama harus antara ${LIMITS.NAMA_MIN}–${LIMITS.NAMA_MAX} karakter`,
      });
      return;
    }

    // ── email ────────────────────────────────────────────────
    if (!isNonEmptyString(email)) {
      res.status(400).json({ message: "Email wajib diisi dan tidak boleh kosong" });
      return;
    }

    const emailBersih = email.trim().toLowerCase();

    if (emailBersih.length > LIMITS.EMAIL_MAX) {
      res.status(400).json({ message: `Email maks ${LIMITS.EMAIL_MAX} karakter` });
      return;
    }

    if (!isValidEmail(emailBersih)) {
      res.status(400).json({ message: "Format email tidak valid" });
      return;
    }

    const penggunaLama = await getPenggunaByEmail(emailBersih);
    if (penggunaLama) {
      res.status(409).json({ message: "Email sudah terdaftar" });
      return;
    }

    const pengguna = await createPengguna({
      nama: nama.trim(),
      email: emailBersih,
    });

    res.status(201).json({
      message: "Pengguna berhasil ditambahkan",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};
