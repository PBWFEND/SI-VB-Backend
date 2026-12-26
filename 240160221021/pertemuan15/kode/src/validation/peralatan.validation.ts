// Pertemuan 13: validasi dipisah dari controller agar bisa diuji tanpa server dan database
import { validationError } from "../errors/app-error.ts";

const KONDISI_VALID = ["baik", "rusak", "perbaikan"];
const POLA_KODE = /^[A-Za-z0-9-]{3,20}$/;
const BATAS_JUMLAH = 10000;

export type DataPeralatan = { nama: string; kode: string; kondisi: string; jumlah?: number; merek?: string };

// Gerbang typeof: id dari URL hanya diterima bila berupa bilangan bulat positif
export const bacaIdDariUrl = (idRaw: string | string[] | undefined): number => {
  const id = typeof idRaw === "string" && /^\d+$/.test(idRaw) ? Number(idRaw) : 0;
  if (id < 1 || id > 2_147_483_647) throw validationError(undefined, "Parameter id harus berupa bilangan bulat positif");
  return id;
};

const cekNama = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || nilai.trim() === "") return "Field nama wajib diisi dengan teks";
  if (nilai.trim().length < 3) return "Field nama minimal 3 karakter";
  if (nilai.trim().length > 100) return "Field nama maksimal 100 karakter";
  return null;
};

const cekKode = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || !POLA_KODE.test(nilai.trim())) {
    return "Field kode wajib 3-20 karakter berupa huruf, angka, atau tanda hubung";
  }
  return null;
};

const cekKondisi = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || !KONDISI_VALID.includes(nilai)) {
    return `Field kondisi harus salah satu dari: ${KONDISI_VALID.join(", ")}`;
  }
  return null;
};

const cekJumlah = (nilai: unknown): string | null => {
  if (typeof nilai !== "number" || !Number.isInteger(nilai) || nilai < 1 || nilai > BATAS_JUMLAH) {
    return `Field jumlah harus bilangan bulat antara 1 dan ${BATAS_JUMLAH}`;
  }
  return null;
};

const cekMerek = (nilai: unknown): string | null => {
  if (typeof nilai !== "string" || nilai.trim() === "") return "Field merek harus berupa teks";
  if (nilai.trim().length > 50) return "Field merek maksimal 50 karakter";
  return null;
};

const bacaObjek = (body: unknown, pesan: string): Record<string, unknown> => {
  const isi = body ?? {};
  if (typeof isi !== "object" || Array.isArray(isi)) throw validationError(["Body harus berupa object JSON"], pesan);
  return isi as Record<string, unknown>;
};

// Field di luar kontrak (termasuk id) ditolak, tidak diabaikan diam-diam
const cekFieldAsing = (body: Record<string, unknown>): string[] =>
  Object.keys(body)
    .filter((kunci) => !["nama", "kode", "kondisi", "jumlah", "merek"].includes(kunci))
    .map((kunci) => `Field ${kunci} tidak dikenal`);

// kode disimpan huruf besar agar "lab-001" dan "LAB-001" dianggap sama
const susunData = (body: Record<string, unknown>): Partial<DataPeralatan> => {
  const { nama, kode, kondisi, jumlah, merek } = body;
  return {
    ...(typeof nama === "string" && { nama: nama.trim() }),
    ...(typeof kode === "string" && { kode: kode.trim().toUpperCase() }),
    ...(typeof kondisi === "string" && { kondisi }),
    ...(typeof jumlah === "number" && { jumlah }),
    ...(typeof merek === "string" && { merek: merek.trim() }),
  };
};

const periksa = (body: Record<string, unknown>, wajib: boolean, pesan: string) => {
  const aturan = { nama: cekNama, kode: cekKode, kondisi: cekKondisi, jumlah: cekJumlah, merek: cekMerek };
  const errors = cekFieldAsing(body);
  for (const [field, cek] of Object.entries(aturan)) {
    // POST: nama, kode, kondisi wajib. jumlah selalu opsional.
    if (body[field] === undefined && (!wajib || field === "jumlah" || field === "merek")) continue;
    const hasil = cek(body[field]);
    if (hasil !== null) errors.push(hasil);
  }
  if (errors.length > 0) throw validationError(errors, pesan);
};

export const validasiDataPeralatan = (body: unknown): DataPeralatan => {
  const isi = bacaObjek(body, "Data peralatan tidak valid");
  periksa(isi, true, "Data peralatan tidak valid");
  return susunData(isi) as DataPeralatan;
};

export const validasiPerubahan = (body: unknown): Partial<DataPeralatan> => {
  const isi = bacaObjek(body, "Data perubahan tidak valid");
  periksa(isi, false, "Data perubahan tidak valid");
  const data = susunData(isi);
  if (Object.keys(data).length === 0) {
    throw validationError(["Kirim minimal satu dari nama, kode, kondisi, jumlah, atau merek"], "Tidak ada field yang diubah");
  }
  return data;
};
