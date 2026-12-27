import { validationError } from "../errors/app-error.ts";

export type DataBuku = { judul: string; penulis: string; tahun: number };
export type FilterBuku = { penulis?: string; tahun?: number };

export const validasiDataBuku = (mentah: unknown): DataBuku => {
  const masalah: string[] = [];
  const body = (mentah ?? {}) as Record<string, unknown>;

  const judul = typeof body.judul === "string" ? body.judul.trim() : "";
  const penulis = typeof body.penulis === "string" ? body.penulis.trim() : "";
  const tahunMentah = body.tahun;
  const tahun = typeof tahunMentah === "number" ? tahunMentah : Number(tahunMentah);

  if (judul === "") masalah.push("judul wajib diisi");
  if (penulis === "") masalah.push("penulis wajib diisi");
  if (!Number.isInteger(tahun) || tahun < 1900 || tahun > new Date().getFullYear() + 1) {
    masalah.push("tahun harus bilangan bulat antara 1900 dan tahun depan");
  }

  if (masalah.length > 0) throw validationError(masalah);
  return { judul, penulis, tahun };
};

export const validasiFilter = (query: Record<string, unknown>): FilterBuku => {
  const filter: FilterBuku = {};
  if (typeof query.penulis === "string" && query.penulis.trim() !== "") {
    filter.penulis = query.penulis.trim().toLowerCase();
  }
  if (typeof query.tahun === "string" && query.tahun.trim() !== "") {
    const tahun = Number(query.tahun);
    if (!Number.isInteger(tahun)) throw validationError(["tahun filter harus bilangan bulat"]);
    filter.tahun = tahun;
  }
  return filter;
};