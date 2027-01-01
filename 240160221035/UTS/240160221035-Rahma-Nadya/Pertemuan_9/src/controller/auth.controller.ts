import type { Request, Response } from "express";
import * as authService from "../service/auth.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;
const MIN_PASSWORD_LENGTH = 8;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getPrismaErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return undefined;
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({
        message: "Body request harus berupa objek JSON yang valid",
      });
      return;
    }

    const { nama, email, nim, password } = req.body;
    const errors: string[] = [];

    if (typeof nama !== "string" || nama.trim().length < 2) {
      errors.push("nama wajib berupa teks minimal 2 karakter");
    }

    if (
      typeof email !== "string" ||
      email.trim().length === 0 ||
      !EMAIL_REGEX.test(email.trim())
    ) {
      errors.push("email wajib berupa alamat email yang valid");
    }

    let normalizedNim: string | null | undefined = undefined;
    if (nim !== undefined && nim !== null) {
      if (typeof nim !== "string" || !NIM_REGEX.test(nim.trim())) {
        errors.push("nim harus berupa 8-15 digit angka");
      } else {
        normalizedNim = nim.trim();
      }
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      errors.push(
        `password wajib berupa string minimal ${MIN_PASSWORD_LENGTH} karakter`
      );
    }

    if (errors.length > 0) {
      res.status(400).json({
        message: "Validasi input gagal",
        errors,
      });
      return;
    }

    const user = await authService.register({
      nama: (nama as string).trim(),
      email: (email as string).trim().toLowerCase(),
      nim: normalizedNim,
      password: password as string,
    });

    res.status(201).json({
      message: "Registrasi berhasil",
      data: user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_SUDAH_TERDAFTAR") {
      res.status(409).json({
        message: "Email sudah terdaftar",
      });
      return;
    }

    if (error instanceof Error && error.message === "NIM_SUDAH_TERDAFTAR") {
      res.status(409).json({
        message: "NIM sudah terdaftar",
      });
      return;
    }

    if (getPrismaErrorCode(error) === "P2002") {
      res.status(409).json({
        message: "Email atau NIM sudah terdaftar",
      });
      return;
    }

    console.error("Register error:", error);
    res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({
        message: "Body request harus berupa objek JSON yang valid",
      });
      return;
    }

    const { email, password } = req.body;
    const errors: string[] = [];

    if (
      typeof email !== "string" ||
      email.trim().length === 0 ||
      !EMAIL_REGEX.test(email.trim())
    ) {
      errors.push("email wajib berupa string yang valid");
    }

    if (typeof password !== "string" || password.length === 0) {
      errors.push("password wajib berupa string yang tidak kosong");
    }

    if (errors.length > 0) {
      res.status(400).json({
        message: "Input login tidak valid",
        errors,
      });
      return;
    }

    const result = await authService.login(
      (email as string).trim().toLowerCase(),
      password as string
    );

    res.status(200).json({
      message: "Login berhasil",
      data: result,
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

    console.error("Login error:", error);
    res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
}