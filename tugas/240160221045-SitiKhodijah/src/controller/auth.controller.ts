import type { Request, Response, NextFunction } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.js";
import { buatToken } from "../service/token.service.js";
import { env } from "../config/env.js";
import { createError } from "../errors/app-error.js";

const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const nimValid = /^\d{12}$/;

export async function handlerRegister(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { nama, nim, email, password } = req.body ?? {};

  // Pengguna tidak boleh menentukan role sendiri
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, "role")) {
    return next(
      createError.badRequest("Role tidak boleh ditentukan saat registrasi.")
    );
  }

  if (
    typeof nama !== "string" ||
    typeof nim !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return next(
      createError.validation(
        "Nama, NIM, email, dan password wajib berupa teks."
      )
    );
  }

  if (!nama.trim() || !nimValid.test(nim) || !emailValid.test(email)) {
    return next(
      createError.validation("Nama, format NIM, atau email tidak valid.")
    );
  }

  if (password.length < 8) {
    return next(
      createError.validation("Password minimal 8 karakter.")
    );
  }

  try {
    const pengguna = await buatAkun({
      nama: nama.trim(),
      nim,
      email: email.toLowerCase().trim(),
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil.",
      data: pengguna,
    });
  } catch (error) {
    return next(error);
  }
}

export async function handlerLogin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return next(
      createError.validation("Email dan password wajib berupa teks.")
    );
  }

  if (!emailValid.test(email) || !password) {
    return next(
      createError.validation("Format email atau password tidak valid.")
    );
  }

  try {
    const pengguna = await autentikasi({
      email: email.toLowerCase().trim(),
      password,
    });

    if (!pengguna) {
      return next(
        createError.unauthorized("Email atau password tidak sesuai.")
      );
    }

    const accessToken = buatToken({
      sub: pengguna.id,
      role: pengguna.role,
    });

    return res.status(200).json({
      success: true,
      message: "Login berhasil.",
      accessToken,
      tokenType: "Bearer",
      expiresIn: env.JWT_EXPIRES_IN,
      data: pengguna,
    });
  } catch (error) {
    return next(error);
  }
}
