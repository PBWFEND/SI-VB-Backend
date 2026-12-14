/**
 * Pertemuan 13 — Service resource buku dengan penyimpanan dalam memori.
 * Tujuan: memusatkan aturan bisnis dan menyediakan `kosongkanToko()` supaya
 *         setiap test mulai dari keadaan awal yang sama.
 * Cara menjalankan: dipanggil oleh controller; test memanggil `kosongkanToko()`.
 * Contoh pengujian: dua buku dengan judul dan penulis sama menghasilkan CONFLICT.
 */

import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../validation/buku.validation.ts";

type Buku = DataBuku & { id: number };

// Map dipakai agar id menjadi kunci dan pencarian berdasarkan id tetap sederhana.
const toko = new Map<number, Buku>();
let urutanId = 1;

/**
 * Mengembalikan daftar buku yang cocok dengan filter. Urutan id dijaga agar
 * assertion tidak berubah ketika test dijalankan berulang kali.
 */
export const daftarBuku = (filter: FilterBuku = {}): Buku[] => {
  const judulCari = filter.judul?.toLowerCase();
  return [...toko.values()]
    .filter((buku) => judulCari === undefined || buku.judul.toLowerCase().includes(judulCari))
    .filter((buku) => filter.minStok === undefined || buku.stok >= filter.minStok)
    .sort((a, b) => a.id - b.id);
};

/**
 * Mengambil satu buku. Ketidakhadian data diterjemahkan menjadi AppError 404
 * di sini agar setiap handler yang memakainya tidak mengulang pemeriksaan.
 */
export const ambilBuku = (id: number): Buku => {
  const buku = toko.get(id);
  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return buku;
};

/**
 * Membuat buku baru. Pemeriksaan duplikat memakai perbandingan huruf kecil
 * agar `Clean Code` dan `clean code` dianggap sebagai data yang sama.
 */
export const buatBuku = (data: DataBuku): Buku => {
  const duplikat = [...toko.values()].some((buku) =>
    buku.judul.toLowerCase() === data.judul.toLowerCase()
    && buku.penulis.toLowerCase() === data.penulis.toLowerCase());

  // Poin 3: teks pesan diubah, test tetap lulus karena memakai `code`.
  if (duplikat) throw conflictError("Judul dan penulis sudah terdaftar, silakan gunakan data lain");

  const buku: Buku = { id: urutanId, ...data };
  urutanId += 1;
  toko.set(buku.id, buku);
  return buku;
};

/**
 * Poin 1: menghapus buku berdasarkan id. Ketidakhadiran data menjadi 404,
 * sehingga controller cukup memanggil fungsi ini tanpa pemeriksaan tambahan.
 */
export const hapusBuku = (id: number): void => {
  const buku = toko.get(id);
  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  toko.delete(id);
};

/**
 * Mengosongkan penyimpanan dan mengulang nomor id. Fungsi ini sengaja
 * diekspor hanya untuk keperluan test; tanpa ini, test dapat lulus atau gagal
 * bergantung pada data yang ditinggalkan test sebelumnya.
 */
export const kosongkanToko = (): void => {
  toko.clear();
  urutanId = 1;
};