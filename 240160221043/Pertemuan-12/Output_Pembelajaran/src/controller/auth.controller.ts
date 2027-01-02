import type { Request, Response, NextFunction } from "express";
import * as authService from "../service/auth.service.ts";
import { generateAccessToken } from "../service/token.service.ts";

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// REGISTER
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { nama, email, password } = req.body ?? {};

    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !nama.trim() ||
      !isValidEmail(email) ||
      password.length < 8
    ) {
      res.status(400).json({
        message:
          "Input tidak valid. Nama wajib diisi, email harus valid, dan password minimal 8 karakter.",
      });
      return;
    }

    const pengguna = await authService.register(
      nama.trim(),
      email.trim(),
      password,
    );

    res.status(201).json({
      message: "Registrasi berhasil",
      data: pengguna,
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !isValidEmail(email) ||
      !password
    ) {
      res.status(400).json({
        message: "Email atau password tidak valid",
      });
      return;
    }

    const pengguna = await authService.login(
      email.trim(),
      password,
    );

    if (!pengguna) {
      res.status(401).json({
        message: "Email atau password salah",
      });
      return;
    }

    const accessToken = generateAccessToken({
      id: pengguna.id,
      email: pengguna.email,
      role: pengguna.role,
    });

    res.status(200).json({
      message: "Login berhasil",
      data: {
        ...pengguna,
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};
