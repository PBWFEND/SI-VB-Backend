import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import {
  getAllPengguna,
  getPenggunaByEmail,
  getPenggunaByNim,
  getPenggunaAuthByEmail,
  createPengguna,
} from "../services/pengguna.service.js";
import {
  hashPassword,
  verifyPassword,
  verifyDummyPassword,
} from "../utils/password.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NIM_REGEX = /^\d{8,15}$/;
const MIN_PASSWORD_LENGTH = 8;

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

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

export const createPenggunaController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({
        message: "Request body harus berupa objek JSON",
      });
      return;
    }

    const { nama, email, nim, password } = req.body;

    if (
      typeof nama !== "string" ||
      typeof email !== "string" ||
      typeof nim !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        message: "Nama, email, NIM, dan password wajib berupa teks",
      });
      return;
    }

    const namaBersih = nama.trim();
    const emailBersih = email.trim().toLowerCase();
    const nimBersih = nim.trim();

    if (namaBersih === "" || emailBersih === "" || nimBersih === "") {
      res.status(400).json({
        message: "Nama, email, dan NIM tidak boleh kosong",
      });
      return;
    }

    if (!EMAIL_REGEX.test(emailBersih)) {
      res.status(400).json({
        message: "Format email tidak valid",
      });
      return;
    }

    if (!NIM_REGEX.test(nimBersih)) {
      res.status(400).json({
        message: "Format NIM harus terdiri dari 8 sampai 15 digit angka",
      });
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      res.status(400).json({
        message: `Password minimal ${MIN_PASSWORD_LENGTH} karakter`,
      });
      return;
    }

    const [penggunaEmail, penggunaNim] = await Promise.all([
      getPenggunaByEmail(emailBersih),
      getPenggunaByNim(nimBersih),
    ]);

    if (penggunaEmail) {
      res.status(409).json({
        message: "Email sudah terdaftar",
      });
      return;
    }

    if (penggunaNim) {
      res.status(409).json({
        message: "NIM sudah terdaftar",
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    const pengguna = await createPengguna({
      nama: namaBersih,
      email: emailBersih,
      nim: nimBersih,
      passwordHash,
    });

    res.status(201).json({
      message: "Pengguna berhasil ditambahkan",
      data: pengguna,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const target = JSON.stringify(error.meta?.target ?? error.message);

      if (target.includes("nim")) {
        res.status(409).json({
          message: "NIM sudah terdaftar",
        });
        return;
      }

      if (target.includes("email")) {
        res.status(409).json({
          message: "Email sudah terdaftar",
        });
        return;
      }

      res.status(409).json({
        message: "Email atau NIM sudah terdaftar",
      });
      return;
    }

    next(error);
  }
};

export const loginPenggunaController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!isPlainObject(req.body)) {
      res.status(400).json({
        message: "Request body harus berupa objek JSON",
      });
      return;
    }

    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        message: "Email dan password wajib berupa teks",
      });
      return;
    }

    const emailBersih = email.trim().toLowerCase();

    if (emailBersih === "" || password === "") {
      res.status(400).json({
        message: "Email dan password wajib diisi",
      });
      return;
    }

    if (!EMAIL_REGEX.test(emailBersih)) {
      res.status(400).json({
        message: "Format email tidak valid",
      });
      return;
    }

    const pengguna = await getPenggunaAuthByEmail(emailBersih);

    if (!pengguna) {
      await verifyDummyPassword(password);
      res.status(401).json({
        message: "Email atau password salah",
      });
      return;
    }

    const passwordValid = await verifyPassword(password, pengguna.passwordHash);

    if (!passwordValid) {
      res.status(401).json({
        message: "Email atau password salah",
      });
      return;
    }

    const { passwordHash: _ignoredHash, ...penggunaPublik } = pengguna;

    res.status(200).json({
      message: "Login berhasil",
      data: penggunaPublik,
    });
  } catch (error) {
    next(error);
  }
};
