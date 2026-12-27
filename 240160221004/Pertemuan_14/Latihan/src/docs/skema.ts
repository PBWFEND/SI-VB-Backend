/**
 * Pertemuan 14 — Pemeriksa skema OpenAPI untuk kebutuhan praktikum.
 * Tujuan: memeriksa contoh dan response memakai bagian skema yang dipakai di sini,
 *         yaitu `type`, `required`, `properties`, `items`, batas nilai, dan `$ref`.
 * Cara menjalankan: diimpor oleh dokumen OpenAPI, client, dan test unit.
 * Contoh pengujian: objek tanpa `judul` ditolak oleh skema `BukuBaru`.
 *
 * Ini bukan validator JSON Schema lengkap. Kata kunci seperti `oneOf`, `pattern`,
 * dan `format` tidak diperiksa, sehingga hasil lulus hanya berlaku untuk skema
 * sederhana yang disusun pada praktikum ini.
 */

/** Bentuk skema yang didukung pemeriksa ini. */
export type Skema = {
  $ref?: string;
  type?: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";
  description?: string;
  format?: string;
  required?: string[];
  properties?: Record<string, Skema>;
  items?: Skema;
  enum?: unknown[];
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  example?: unknown;
};

/** Daftar skema pada `components.schemas`, dipakai untuk menyelesaikan `$ref`. */
export type DaftarSkema = Record<string, Skema>;

/**
 * `$ref` pada praktikum ini selalu menunjuk ke `#/components/schemas/Nama`.
 * Nama diambil dari bagian akhir rujukan, lalu dicari pada daftar skema.
 */
const selesaikanRef = (skema: Skema, daftar: DaftarSkema): Skema => {
  if (skema.$ref === undefined) return skema;
  const bagian = skema.$ref.split("/");
  const nama = bagian.at(-1);
  if (nama === undefined) throw new Error("Rujukan skema tidak memiliki nama");
  const hasil = daftar[nama];
  if (hasil === undefined) throw new Error(`Skema ${nama} tidak ditemukan`);
  return hasil;
};

/**
 * Pemeriksaan objek memastikan field wajib hadir dan setiap field yang dikirim
 * sesuai dengan skema propertinya. Field opsional yang tidak dikirim diabaikan.
 */
const cocokObjek = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (nilai === null || typeof nilai !== "object" || Array.isArray(nilai)) return false;
  const record = nilai as Record<string, unknown>;
  const wajib = skema.required ?? [];
  if (!wajib.every((kunci) => Object.hasOwn(record, kunci))) return false;
  const properti = skema.properties ?? {};
  return Object.entries(properti).every(([kunci, subSkema]) =>
    !Object.hasOwn(record, kunci) || cocokSkema(subSkema, record[kunci], daftar));
};

/** Pemeriksaan larik memakai satu skema item untuk setiap unsur. */
const cocokLarik = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  if (!Array.isArray(nilai)) return false;
  const item = skema.items;
  return item === undefined || nilai.every((unsur: unknown) => cocokSkema(item, unsur, daftar));
};

/** Jenis primitive dicek dengan guard typeof, bukan konversi paksa. */
const cocokJenis = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  switch (skema.type) {
    case "object": return cocokObjek(skema, nilai, daftar);
    case "array": return cocokLarik(skema, nilai, daftar);
    case "string": return typeof nilai === "string";
    case "number": return typeof nilai === "number" && Number.isFinite(nilai);
    case "integer": return typeof nilai === "number" && Number.isInteger(nilai);
    case "boolean": return typeof nilai === "boolean";
    case "null": return nilai === null;
    default: return true;
  }
};

/** Pemeriksaan batas minimum, maksimum, minLength, maxLength, dan enum. */
const cocokBatas = (skema: Skema, nilai: unknown): boolean => {
  if (typeof nilai === "number") {
    if (skema.minimum !== undefined && nilai < skema.minimum) return false;
    if (skema.maximum !== undefined && nilai > skema.maximum) return false;
  }
  if (typeof nilai === "string") {
    if (skema.minLength !== undefined && nilai.length < skema.minLength) return false;
    if (skema.maxLength !== undefined && nilai.length > skema.maxLength) return false;
  }
  if (skema.enum !== undefined && !skema.enum.includes(nilai)) return false;
  return true;
};

/**
 * Fungsi publik yang dipakai client dan test. `$ref` diselesaikan terlebih dahulu,
 * kemudian jenis dan batas nilai diperiksa.
 */
export const cocokSkema = (skema: Skema, nilai: unknown, daftar: DaftarSkema): boolean => {
  const target = selesaikanRef(skema, daftar);
  if (!cocokJenis(target, nilai, daftar)) return false;
  return cocokBatas(target, nilai);
};