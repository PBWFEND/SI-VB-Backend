import type { Request, Response, NextFunction } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import {
  findUserByEmail,
  hashPassword,
  registerUser,
  verifyPassword,
} from "../services/auth.service.js";
import {
  isPlainObject,
  isNonEmptyString,
  isValidEmail,
  isStringInLength,
  LIMITS,
} from "../middleware/validate.middleware.js";
import {
  validationError,
  conflict,
  unauthorized,
} from "../errors/app-error.js";
import { env } from "../config/env.js";

// ============================================================
// POST /auth/register
// ============================================================
export const register = async (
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

    const { nama, email, password } = req.body;

    if (!isNonEmptyString(nama)) {
      throw validationError("Nama wajib diisi dan tidak boleh kosong", {
        field: "nama",
        rule: "required",
      });
    }
    if (!isNonEmptyString(email)) {
      throw validationError("Email wajib diisi dan tidak boleh kosong", {
        field: "email",
        rule: "required",
      });
    }
    if (!isNonEmptyString(password)) {
      throw validationError("Password wajib diisi dan tidak boleh kosong", {
        field: "password",
        rule: "required",
      });
    }

    if (!isStringInLength(nama, LIMITS.NAMA_MIN, LIMITS.NAMA_MAX)) {
      throw validationError(`Nama harus antara ${LIMITS.NAMA_MIN}–${LIMITS.NAMA_MAX} karakter`, {
        field: "nama",
        min: LIMITS.NAMA_MIN,
        max: LIMITS.NAMA_MAX,
      });
    }

    const emailBersih = email.trim().toLowerCase();

    if (emailBersih.length > LIMITS.EMAIL_MAX) {
      throw validationError(`Email maks ${LIMITS.EMAIL_MAX} karakter`, {
        field: "email",
        max: LIMITS.EMAIL_MAX,
      });
    }

    if (!isValidEmail(emailBersih)) {
      throw validationError("Format email tidak valid", {
        field: "email",
        rule: "email_format",
      });
    }

    if (password.length < LIMITS.PASSWORD_MIN) {
      throw validationError(`Password minimal ${LIMITS.PASSWORD_MIN} karakter`, {
        field: "password",
        min: LIMITS.PASSWORD_MIN,
      });
    }

    if (password.length > LIMITS.PASSWORD_MAX) {
      throw validationError(`Password maksimal ${LIMITS.PASSWORD_MAX} karakter`, {
        field: "password",
        max: LIMITS.PASSWORD_MAX,
      });
    }

    const penggunaLama = await findUserByEmail(emailBersih);
    if (penggunaLama) {
      throw conflict("Email sudah terdaftar", {
        field: "email",
        reason: "duplicate",
      });
    }

    const passwordHash = await hashPassword(password);

    const pengguna = await registerUser({
      nama: nama.trim(),
      email: emailBersih,
      passwordHash,
    });

    res.status(201).json({
      status: "success",
      message: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /auth/login
// ============================================================
export const login = async (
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

    const { email, password } = req.body;

    if (!isNonEmptyString(email)) {
      throw validationError("Email wajib diisi dan tidak boleh kosong", {
        field: "email",
        rule: "required",
      });
    }
    if (!isNonEmptyString(password)) {
      throw validationError("Password wajib diisi dan tidak boleh kosong", {
        field: "password",
        rule: "required",
      });
    }
    if (password.length > LIMITS.PASSWORD_MAX) {
      throw validationError(`Password maksimal ${LIMITS.PASSWORD_MAX} karakter`, {
        field: "password",
        max: LIMITS.PASSWORD_MAX,
      });
    }

    const emailBersih = email.trim().toLowerCase();
    const user = await findUserByEmail(emailBersih);

    if (!user || !user.passwordHash) {
      throw unauthorized("Email atau password salah");
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      throw unauthorized("Email atau password salah");
    }

    const signOptions: SignOptions = {
      algorithm: "HS256",
      expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
    };

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      env.JWT_SECRET,
      signOptions
    );

    res.status(200).json({
      status: "success",
      message: "Login berhasil",
      token,
      data: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
