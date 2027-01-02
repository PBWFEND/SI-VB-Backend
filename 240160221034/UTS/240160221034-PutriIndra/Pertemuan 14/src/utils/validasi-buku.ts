type DataInputBuku = Record<string, unknown>;

const BATAS_JUDUL = 150;
const MIN_JUDUL = 3;
export const BATAS_PENULIS = 100;
export const BATAS_STOK = 1000000;

// Memeriksa ID dari URL
export const ambilId = (nilai: string | string[] | undefined): number | null => {
  if (typeof nilai !== "string" || nilai.trim() === "") {
    return null;
  }

  const id = Number(nilai);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  return id;
};

// Memeriksa data buku baru
export const periksaBukuBaru = (data: DataInputBuku): string[] => {
  const kesalahan: string[] = [];

  if (
    typeof data.judul !== "string" ||
    data.judul.trim().length < MIN_JUDUL ||
    data.judul.trim().length > BATAS_JUDUL
  ) {
    kesalahan.push("Judul buku harus terdiri dari 3 sampai 150 karakter");
  }

  if (
    typeof data.penulis !== "string" ||
    data.penulis.trim() === "" ||
    data.penulis.trim().length > BATAS_PENULIS
  ) {
    kesalahan.push("Nama penulis harus diisi dan maksimal 100 karakter");
  }

  if (
    typeof data.tahun !== "number" ||
    !Number.isInteger(data.tahun) ||
    data.tahun < 1000 ||
    data.tahun > 2100
  ) {
    kesalahan.push("Tahun harus berupa bilangan bulat antara 1000 sampai 2100");
  }

  if (
    data.stok !== undefined &&
    (typeof data.stok !== "number" ||
      !Number.isInteger(data.stok) ||
      data.stok < 0 ||
      data.stok > BATAS_STOK)
  ) {
    kesalahan.push("Stok harus berupa bilangan bulat antara 0 sampai 1000000");
  }

  return kesalahan;
};

// Memeriksa data perubahan buku
export const periksaPerubahanBuku = (data: DataInputBuku): string[] => {
  const kesalahan: string[] = [];

  if (
    data.judul !== undefined &&
    (typeof data.judul !== "string" ||
      data.judul.trim().length < MIN_JUDUL ||
      data.judul.trim().length > BATAS_JUDUL)
  ) {
    kesalahan.push("Judul harus terdiri dari 3 sampai 150 karakter");
  }

  if (
    data.penulis !== undefined &&
    (typeof data.penulis !== "string" ||
      data.penulis.trim() === "" ||
      data.penulis.trim().length > BATAS_PENULIS)
  ) {
    kesalahan.push("Penulis harus berupa teks, tidak kosong, dan maksimal 100 karakter");
  }

  if (
    data.tahun !== undefined &&
    (typeof data.tahun !== "number" ||
      !Number.isInteger(data.tahun) ||
      data.tahun < 1000 ||
      data.tahun > 2100)
  ) {
    kesalahan.push("Tahun harus berupa bilangan bulat antara 1000 sampai 2100");
  }

  if (
    data.stok !== undefined &&
    (typeof data.stok !== "number" ||
      !Number.isInteger(data.stok) ||
      data.stok < 0 ||
      data.stok > BATAS_STOK)
  ) {
    kesalahan.push("Stok harus berupa bilangan bulat antara 0 sampai 1000000");
  }

  return kesalahan;
};

// Menyiapkan data yang akan diperbarui
export const susunDataPatch = (body: Record<string, unknown>) => {
  const { judul, penulis, tahun, stok } = body;

  const data: {
    judul?: string;
    penulis?: string;
    tahun?: number;
    stok?: number;
  } = {};

  if (typeof judul === "string") data.judul = judul.trim();
  if (typeof penulis === "string") data.penulis = penulis.trim();
  if (typeof tahun === "number") data.tahun = tahun;
  if (typeof stok === "number") data.stok = stok;

  return data;
};