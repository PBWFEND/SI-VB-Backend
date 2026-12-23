/**
 * Pertemuan 9 (UTS Laboratorium) - Controller authentication.
 * Memvalidasi body, memilih kode status, dan membentuk response tanpa password atau hash.
 */

import type { Request, Response } from "express";
import { errorDariStatus } from "../errors/app-error.ts";
import { ambilProfil, autentikasi, buatAkun } from "../service/auth.service.ts";
import { buatToken } from "../service/token.service.ts";

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAKS_EMAIL = 254;
const MAKS_NAMA = 100;
const MIN_PASSWORD = 8;
const MAKS_PASSWORD = 128;

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data, requestId: response.locals.requestId });
};

// Pertemuan 12: tidak menulis response sendiri, cukup melempar AppError
const sendError = (_response: Response, statusCode: number, message: string, details?: unknown): never => {
  throw errorDariStatus(statusCode, message, details);
};

// Prisma memberi kode P2002 bila email sudah dipakai akun lain
const isDuplikat = (error: unknown): boolean => {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
};

// Body harus object JSON biasa, bukan array, angka, atau kosong
const bacaObjek = (body: unknown): Record<string, unknown> | null => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
};

// ----- Pemeriksa per field: mengembalikan pesan error, atau null bila valid -----

const cekNama = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || nilai.trim() === "") return "Field nama wajib diisi dengan teks";
  if (nilai.trim().length > MAKS_NAMA) return `Field nama maksimal ${MAKS_NAMA} karakter`;
  return null;
};

const cekEmail = (nilai: unknown): string | null => {
  if (typeof nilai !== "string") return "Field email wajib berupa teks";
  const email = nilai.trim();
  if (email.length > MAKS_EMAIL || !POLA_EMAIL.test(email)) {
    return "Field email harus memiliki format yang valid";
  }
  return null;
};

// Register: aturan password diterapkan
const cekPasswordBaru = (nilai: unknown): string | null => {
  if (typeof nilai !== "string") return "Field password wajib berupa teks";
  if (nilai.length < MIN_PASSWORD || nilai.length > MAKS_PASSWORD) {
    return `Field password harus ${MIN_PASSWORD} sampai ${MAKS_PASSWORD} karakter`;
  }
  return null;
};

// Login: hanya memastikan ada teks. Panjang minimum tidak diperiksa agar password salah tetap dijawab 401.
const cekPasswordLogin = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || nilai.length === 0 || nilai.length > MAKS_PASSWORD) {
    return "Field password wajib diisi dengan teks";
  }
  return null;
};

const tambahBila = (errors: string[], pesan: string | null) => {
  if (pesan !== null) errors.push(pesan);
};

export const handlerRegister = async (request: Request, response: Response) => {
  const body = bacaObjek(request.body);
  if (!body) return sendError(response, 400, "Validasi gagal", ["Body harus berupa object JSON"]);

  const errors: string[] = [];
  tambahBila(errors, cekNama(body.nama));
  tambahBila(errors, cekEmail(body.email));
  tambahBila(errors, cekPasswordBaru(body.password));
  if (Object.hasOwn(body, "role")) errors.push("Field role tidak boleh dikirim");
  if (errors.length > 0) return sendError(response, 400, "Validasi gagal", errors);

  const { nama, email, password } = body;
  // Penjaga kedua: memastikan service hanya menerima string
  if (typeof nama !== "string" || typeof email !== "string" || typeof password !== "string") {
    return sendError(response, 400, "Validasi gagal", ["Field nama, email, dan password wajib berupa teks"]);
  }

  try {
    // Email disimpan huruf kecil agar "Ayu@x.test" dan "ayu@x.test" dianggap akun yang sama
    const akun = await buatAkun({ nama: nama.trim(), email: email.trim().toLowerCase(), password });
    // 201 Created: akun baru tersimpan. Response hanya berisi profil publik.
    return sendSuccess(response, 201, "Akun berhasil dibuat", akun);
  } catch (error) {
    // 409 Conflict: input valid, tetapi email sudah terdaftar
    if (isDuplikat(error)) return sendError(response, 409, "Email sudah terdaftar");
    throw error;
  }
};

export const handlerProfilSaya = async (_request: Request, response: Response) => {
  const akun = await ambilProfil(response.locals.klaim.sub);
  if (!akun) return sendError(response, 404, "Pengguna tidak ditemukan");
  return sendSuccess(response, 200, "Profil berhasil diambil", akun);
};

export const handlerLogin = async (request: Request, response: Response) => {
  const body = bacaObjek(request.body);
  if (!body) return sendError(response, 400, "Validasi gagal", ["Body harus berupa object JSON"]);

  const errors: string[] = [];
  tambahBila(errors, cekEmail(body.email));
  tambahBila(errors, cekPasswordLogin(body.password));
  if (errors.length > 0) return sendError(response, 400, "Validasi gagal", errors);

  const { email, password } = body;
  if (typeof email !== "string" || typeof password !== "string") {
    return sendError(response, 400, "Validasi gagal", ["Field email dan password wajib berupa teks"]);
  }

  const akun = await autentikasi(email.trim().toLowerCase(), password);
  // Email tidak ditemukan dan password salah dijawab sama persis supaya tidak membocorkan akun
  if (!akun) return sendError(response, 401, "Email atau password tidak sesuai");

  const token = buatToken({ sub: akun.id, role: akun.role });
  return sendSuccess(response, 200, "Login berhasil", { ...akun, token });
};