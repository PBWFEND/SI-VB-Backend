
import { Request, Response } from "express";
import * as authService from "../service/auth.service";

export const register = async (req: Request, res: Response) => {
  try {
    const { nama, email, password } = req.body;

    if (
      typeof nama !== "string" ||
      !nama.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      res.status(400).json({
        message: "Nama, email, dan password minimal 8 karakter wajib diisi",
      });
      return;
    }

    const user = await authService.register({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    res.status(201).json({
      message: "Registrasi berhasil",
      user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_SUDAH_TERDAFTAR") {
      res.status(409).json({ message: "Email sudah terdaftar" });
      return;
    }

    res.status(500).json({ message: "Gagal melakukan registrasi" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      res.status(400).json({
        message: "Email dan password wajib diisi",
      });
      return;
    }

    const result = await authService.login(
      email.trim().toLowerCase(),
      password
    );

    res.json({
      message: "Login berhasil",
      ...result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ATAU_PASSWORD_SALAH"
    ) {
      res.status(401).json({
        message: "Email atau password salah",
      });
      return;
    }

    res.status(500).json({ message: "Gagal melakukan login" });
  }
};
