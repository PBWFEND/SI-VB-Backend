import type { Request, Response } from "express";
import {
  buatPengguna,
  cariPenggunaDenganEmail,
  verifikasiPassword,
  buatAccessToken,
} from "../service/auth.service.ts";


export async function register(req: Request, res: Response) {
  const body = req.body;

  // Pastikan body berupa object JSON.
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "Body harus berupa object JSON",
    });
  }

    // Role tidak boleh ditentukan sendiri saat registrasi.
  if (Object.prototype.hasOwnProperty.call(body, "role")) {
    return res.status(400).json({
      success: false,
      message: "Role tidak boleh ditentukan saat registrasi",
    });
  }

  const { nim, nama, email, password } = body;

  // Pastikan semua data yang diperlukan tersedia.
  if (
    typeof nim !== "string" ||
    nim.trim() === "" ||
    typeof nama !== "string" ||
    nama.trim() === "" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "NIM, nama, email, dan password wajib diisi",
    });
  }

  // Password harus minimal 8 karakter.
  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password minimal 8 karakter",
    });
  }

  // Pemeriksaan format email sederhana.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Format email tidak valid",
    });
  }

  try {
    const pengguna = await buatPengguna({
      nim: nim.trim(),
      nama: nama.trim(),
      email: email.trim(),
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Akun berhasil dibuat",
      data: {
        id: pengguna.id,
        nim: pengguna.nim,
        nama: pengguna.nama,
        email: pengguna.email,
      },
    });
  } catch (error) {
    return res.status(409).json({
      success: false,
      message: "NIM atau email sudah digunakan",
    });
  }
}

export async function login(req: Request, res: Response) {
  const body = req.body;

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "Body harus berupa object JSON",
    });
  }

  const { email, password } = body;

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Email dan password wajib diisi",
    });
  }

  const pengguna = await cariPenggunaDenganEmail(email.trim());

  if (
    !pengguna ||
    !(await verifikasiPassword(password, pengguna.passwordHash))
  ) {
    return res.status(401).json({
      success: false,
      message: "Email atau password salah",
    });
  }

  const accessToken = buatAccessToken({
  id: pengguna.id,
  email: pengguna.email,
  role: pengguna.role,
});

return res.status(200).json({
  success: true,
  message: "Login berhasil",
  data: {
    id: pengguna.id,
    nim: pengguna.nim,
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
    accessToken,
  },
});
}