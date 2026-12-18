
import type { Request, Response, NextFunction } from "express";
import * as AuthService from "../service/auth.service.ts";

// Memeriksa apakah body merupakan objek JSON
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// POST /auth/register
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ message: "Body harus berupa objek JSON" });
      return;
    }

    const allowedFields = ["nama", "nim", "email", "password"];

    if (Object.keys(req.body).some((key) => !allowedFields.includes(key))) {
      res.status(400).json({ message: "Terdapat field yang tidak diizinkan" });
      return;
    }

    const { nama, nim, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      nama.trim() === "" ||
      typeof nim !== "string" ||
      !/^\d{12}$/.test(nim) ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      res.status(400).json({
        message: "Data tidak valid. Periksa nama, NIM (12 digit), email, dan password (minimal 8 karakter).",
      });
      return;
    }

    const pengguna = await AuthService.registerUser({
      nama: nama.trim(),
      nim,
      email: email.trim().toLowerCase(),
      password,
    });

    res.status(201).json({
      message: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error: any) {
    // P2002: NIM atau email sudah terdaftar
    if (error?.code === "P2002") {
      res.status(409).json({
        message: "NIM atau email sudah terdaftar",
      });
      return;
    }

    next(error);
  }
};

// POST /auth/login
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({ message: "Body harus berupa objek JSON" });
      return;
    }

    const allowedFields = ["email", "password"];

    if (Object.keys(req.body).some((key) => !allowedFields.includes(key))) {
      res.status(400).json({ message: "Terdapat field yang tidak diizinkan" });
      return;
    }

    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length === 0
    ) {
      res.status(400).json({
        message: "Email atau password tidak valid",
      });
      return;
    }

    const pengguna = await AuthService.loginUser(
      email.trim().toLowerCase(),
      password
    );

    if (!pengguna) {
      res.status(401).json({
        message: "Email atau password salah",
      });
      return;
    }

    res.status(200).json({
      message: "Login berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};
