import { AppError } from "../errors/app-error";

export interface InputBukuBersih {
  judul: string;
  penulis: string;
  penerbit?: string;
  tahun?: number;
  stok: number;
}

export interface FilterBukuBersih {
  judul?: string;
  minStok?: number;
}

export function validasiDataBuku(input: unknown): InputBukuBersih {
  const record =
    input && typeof input === "object" ? (input as Record<string, unknown>) : {};

  const details: string[] = [];
  const judul = typeof record.judul === "string" ? record.judul.trim() : "";
  const penulis =
    typeof record.penulis === "string" ? record.penulis.trim() : "";

  if (!judul) details.push("judul wajib diisi");
  if (judul.length > 100) details.push("judul maksimal 100 karakter");
  if (!penulis) details.push("penulis wajib diisi");

  const stokMentah = record.stok ?? 0;
  const stokValid =
    typeof stokMentah === "number" &&
    Number.isSafeInteger(stokMentah) &&
    stokMentah >= 0;

  if (!stokValid) {
    details.push("stok harus bilangan bulat >= 0");
  }

  let tahun: number | undefined;
  if (record.tahun !== undefined && record.tahun !== null) {
    const tahunMax = new Date().getFullYear();
    if (
      typeof record.tahun !== "number" ||
      !Number.isSafeInteger(record.tahun) ||
      record.tahun < 1 ||
      record.tahun > tahunMax
    ) {
      details.push(`tahun harus bilangan bulat 1..${tahunMax}`);
    } else {
      tahun = record.tahun;
    }
  }

  if (details.length > 0) {
    throw new AppError("Validasi data buku gagal", 400, "VALIDATION_ERROR", details);
  }

  const penerbit =
    typeof record.penerbit === "string" && record.penerbit.trim().length > 0
      ? record.penerbit.trim()
      : undefined;

  return {
    judul,
    penulis,
    ...(penerbit ? { penerbit } : {}),
    ...(tahun !== undefined ? { tahun } : {}),
    stok: stokMentah as number,
  };
}

export function validasiFilter(query: Record<string, unknown>): FilterBukuBersih {
  const hasil: FilterBukuBersih = {};

  if (typeof query.judul === "string" && query.judul.trim().length > 0) {
    hasil.judul = query.judul.trim().toLowerCase();
  }

  if (query.minStok !== undefined && query.minStok !== "") {
    const raw = String(query.minStok).trim();
    if (!/^\d+$/.test(raw)) {
      throw new AppError("minStok harus berupa bilangan bulat", 400, "VALIDATION_ERROR", [
        "minStok tidak valid",
      ]);
    }
    hasil.minStok = Number(raw);
  }

  return hasil;
}
