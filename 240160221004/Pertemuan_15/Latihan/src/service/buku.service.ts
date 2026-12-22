import { conflictError, notFoundError } from "../errors/app-error.ts";
import type { DataBuku, FilterBuku } from "../validation/buku.validation.ts";

type Buku = DataBuku & { id: number };

const toko = new Map<number, Buku>();
let urutanId = 1;

export const ukuranToko = (): number => toko.size;

export const daftarBuku = (filter: FilterBuku = {}): Buku[] =>
  [...toko.values()].filter((b) => {
    if (filter.penulis !== undefined && b.penulis.toLowerCase() !== filter.penulis) return false;
    if (filter.tahun !== undefined && b.tahun !== filter.tahun) return false;
    return true;
  });

export const ambilBuku = (id: number): Buku => {
  const buku = toko.get(id);
  if (buku === undefined) throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  return buku;
};

export const buatBuku = (data: DataBuku): Buku => {
  const bentrok = [...toko.values()].some(
    (b) => b.judul.toLowerCase() === data.judul.toLowerCase() && b.penulis.toLowerCase() === data.penulis.toLowerCase(),
  );
  if (bentrok) throw conflictError("Buku dengan judul dan penulis yang sama sudah ada");
  const buku: Buku = { id: urutanId++, ...data };
  toko.set(buku.id, buku);
  return buku;
};