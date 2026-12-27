/**
 * Pertemuan 14 — Validasi data buku.
 * Instruksi 4: maxLength judul diubah menjadi 50 agar selaras dengan dokumen.
 */

import { validationError } from "../errors/app-error.ts";

export type DataBuku = {
  judul: string;
  penulis: string;
  penerbit?: string;
  stok?: number;
};

export type FilterBuku = {
  judul?: string;
  minStok?: number;
};

export const validasiDataBuku = (body: unknown): DataBuku => {
  const kesalahan: string[] = [];
  if (body === null || typeof body !== "object") {
    throw validationError(["Body harus berupa objek"]);
  }
  const record = body as Record<string, unknown>;

  const judul = record.judul;
  if (typeof judul !== "string" || judul.trim() === "") {
    kesalahan.push("judul wajib diisi");
  } else if (judul.length > 50) {
    // Instruksi 4: batas 50, bukan 100
    kesalahan.push("judul maksimal 50 karakter");
  }

  const penulis = record.penulis;
  if (typeof penulis !== "string" || penulis.trim() === "") {
    kesalahan.push("penulis wajib diisi");
  } else if (penulis.length > 80) {
    kesalahan.push("penulis maksimal 80 karakter");
  }

  // Instruksi 1: penerbit opsional, tetapi jika dikirim harus string valid
  const penerbit = record.penerbit;
  if (penerbit !== undefined) {
    if (typeof penerbit !== "string" || penerbit.trim() === "") {
      kesalahan.push("penerbit harus berupa string tidak kosong");
    } else if (penerbit.length > 80) {
      kesalahan.push("penerbit maksimal 80 karakter");
    }
  }

  const stok = record.stok;
  if (stok !== undefined) {
    if (typeof stok !== "number" || !Number.isInteger(stok) || stok < 0) {
      kesalahan.push("stok harus berupa bilangan bulat non-negatif");
    }
  }

  if (kesalahan.length > 0) throw validationError(kesalahan);

  return {
    judul: judul as string,
    penulis: penulis as string,
    ...(penerbit !== undefined ? { penerbit: penerbit as string } : {}),
    ...(stok !== undefined ? { stok: stok as number } : {}),
  };
};

export const validasiFilter = (query: Record<string, unknown>): FilterBuku => {
  const kesalahan: string[] = [];
  const hasil: FilterBuku = {};

  const judul = query.judul;
  if (judul !== undefined) {
    if (typeof judul !== "string") {
      kesalahan.push("judul filter harus berupa string");
    } else if (judul.length > 50) {
      kesalahan.push("judul filter maksimal 50 karakter");
    } else {
      hasil.judul = judul;
    }
  }

  const minStok = query.minStok;
  if (minStok !== undefined) {
    if (typeof minStok !== "string" || !/^\d+$/.test(minStok)) {
      kesalahan.push("minStok harus berupa bilangan bulat non-negatif");
    } else {
      hasil.minStok = Number(minStok);
    }
  }

  if (kesalahan.length > 0) throw validationError(kesalahan);
  return hasil;
};