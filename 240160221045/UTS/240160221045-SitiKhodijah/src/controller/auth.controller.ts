
import type { Request, Response } from "express";
import { autentikasi, buatAkun } from "../service/auth.service.js";
import { buatToken } from "../service/token.service.js";

const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const nimValid = /^\d{12}$/;

export async function handlerRegister(req: Request, res: Response) {
  const { nama, nim, email, password } = req.body ?? {};

  // Pengguna tidak boleh menentukan role sendiri
  if (Object.prototype.hasOwnProperty.call(req.body ?? {}, "role")) {
    return res.status(400).json({
      success: false,
      message: "Role tidak boleh ditentukan saat registrasi.",
    });
  }

  if (
    typeof nama !== "string" ||
    typeof nim !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Nama, NIM, email, dan password wajib berupa teks.",
    });
  }

  if (!nama.trim() || !nimValid.test(nim) || !emailValid.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Nama, format NIM, atau email tidak valid.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password minimal 8 karakter.",
    });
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
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "NIM atau email sudah terdaftar.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}

export async function handlerLogin(req: Request, res: Response) {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email dan password wajib berupa teks.",
    });
  }

  if (!emailValid.test(email) || !password) {
    return res.status(400).json({
      success: false,
      message: "Format email atau password tidak valid.",
    });
  }

  try {
    const pengguna = await autentikasi({
      email: email.toLowerCase().trim(),
      password,
    });

    if (!pengguna) {
      return res.status(401).json({
        success: false,
        message: "Email atau password tidak sesuai.",
      });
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
      expiresIn: process.env.JWT_EXPIRES_IN || "15m",
      data: pengguna,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server.",
    });
  }
}
