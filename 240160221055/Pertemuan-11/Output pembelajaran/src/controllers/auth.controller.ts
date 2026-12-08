
import type { Request, Response, NextFunction } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import {
  findUserByEmail,
  hashPassword,
  registerUser,
  verifyPassword,
} from "../services/auth.service.js";
import {
  isNonEmptyString,
  isValidEmail,
  isStringInLength,
  LIMITS,
} from "../middleware/validate.middleware.js";

// ============================================================
// POST /auth/register
// Body: { nama, email, password }
//
// Validasi:
//   - nama   : string, 2–100 karakter
//   - email  : string, format valid, maks 254 karakter
//   - password: string, 8–72 karakter
// ============================================================
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { nama, email, password } = req.body;

    // ── Tipe dasar ──────────────────────────────────────────
    if (!isNonEmptyString(nama)) {
      res.status(400).json({ message: "Nama wajib diisi dan tidak boleh kosong" });
      return;
    }
    if (!isNonEmptyString(email)) {
      res.status(400).json({ message: "Email wajib diisi dan tidak boleh kosong" });
      return;
    }
    if (!isNonEmptyString(password)) {
      res.status(400).json({ message: "Password wajib diisi dan tidak boleh kosong" });
      return;
    }

    // ── Panjang ─────────────────────────────────────────────
    if (!isStringInLength(nama, LIMITS.NAMA_MIN, LIMITS.NAMA_MAX)) {
      res.status(400).json({
        message: `Nama harus antara ${LIMITS.NAMA_MIN}–${LIMITS.NAMA_MAX} karakter`,
      });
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

    if (password.length < LIMITS.PASSWORD_MIN) {
      res.status(400).json({
        message: `Password minimal ${LIMITS.PASSWORD_MIN} karakter`,
      });
      return;
    }

    if (password.length > LIMITS.PASSWORD_MAX) {
      res.status(400).json({
        message: `Password maksimal ${LIMITS.PASSWORD_MAX} karakter`,
      });
      return;
    }

    // ── Duplikat email ──────────────────────────────────────
    const penggunaLama = await findUserByEmail(emailBersih);
    if (penggunaLama) {
      res.status(409).json({ message: "Email sudah terdaftar" });
      return;
    }

    const passwordHash = await hashPassword(password);

    const pengguna = await registerUser({
      nama: nama.trim(),
      email: emailBersih,
      passwordHash,
    });

    res.status(201).json({
      message: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /auth/login
// Body: { email, password }
//
// Validasi:
//   - email   : string, tidak kosong, format valid
//   - password: string, tidak kosong
// Respons 401 generik untuk mencegah user enumeration.
// ============================================================
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    // ── Tipe & keberadaan ───────────────────────────────────
    if (!isNonEmptyString(email)) {
      res.status(400).json({ message: "Email wajib diisi" });
      return;
    }
    if (!isNonEmptyString(password)) {
      res.status(400).json({ message: "Password wajib diisi" });
      return;
    }

    // ── Batas panjang (tolak sebelum query DB) ───────────────
    const emailBersih = email.trim().toLowerCase();
    if (emailBersih.length > LIMITS.EMAIL_MAX || password.length > LIMITS.PASSWORD_MAX) {
      // Respons sama dengan "salah" agar tidak bocorkan info
      res.status(401).json({ message: "Email atau password salah" });
      return;
    }

    if (!isValidEmail(emailBersih)) {
      res.status(400).json({ message: "Format email tidak valid" });
      return;
    }

    const pengguna = await findUserByEmail(emailBersih);

    if (
      !pengguna ||
      !pengguna.passwordHash ||
      !(await verifyPassword(password, pengguna.passwordHash))
    ) {
      res.status(401).json({ message: "Email atau password salah" });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN;

    if (!jwtSecret) throw new Error("JWT_SECRET belum dikonfigurasi");
    if (!expiresIn) throw new Error("JWT_EXPIRES_IN belum dikonfigurasi");

    const signOptions: SignOptions = {
      subject: String(pengguna.id),
      expiresIn: expiresIn as NonNullable<SignOptions["expiresIn"]>,
    };

    const accessToken = jwt.sign(
      { role: pengguna.role },
      jwtSecret,
      signOptions
    );

    res.status(200).json({
      message: "Login berhasil",
      data: {
        id: pengguna.id,
        nama: pengguna.nama,
        email: pengguna.email,
        role: pengguna.role,
      },
      accessToken,
    });
  } catch (error) {
    next(error);
  }
};
