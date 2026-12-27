/**
 * Pertemuan 14 — Service resource buku.
 * Instruksi 1: field `penerbit` ditambahkan pada data buku.
 */

import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../validation/buku.validation.ts";

export type Buku = {
  id: number;
  judul: string;
  penulis: string;
  penerbit?: string;
  stok: number;
};

const daftar: Buku[] = [];
let idBerikutnya = 1;

export const daftarBuku = (filter: FilterBuku): Buku[] => {
  return daftar.filter((buku) => {
    if (filter.judul !== undefined && !buku.judul.toLowerCase().includes(filter.judul.toLowerCase())) {
      return false;
    }
    if (filter.minStok !== undefined && buku.stok < filter.minStok) {
      return false;
    }
    return true;
  });
};

export const ambilBuku = (id: number): Buku => {
  const buku = daftar.find((item) => item.id === id);
  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return buku;
};

export const buatBuku = (data: DataBuku): Buku => {
  const duplikat = daftar.some(
    (item) => item.judul.toLowerCase() === data.judul.toLowerCase()
      && item.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );
  if (duplikat) {
    throw conflictError("Buku dengan judul dan penulis tersebut sudah ada");
  }
  const buku: Buku = {
    id: idBerikutnya++,
    judul: data.judul,
    penulis: data.penulis,
    ...(data.penerbit !== undefined ? { penerbit: data.penerbit } : {}),
    stok: data.stok ?? 0,
  };
  daftar.push(buku);
  return buku;
};