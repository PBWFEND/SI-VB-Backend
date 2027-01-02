// Data yang diperlukan untuk registrasi
export type DataRegistrasi = {
  nim: string;
  nama: string;
  email: string;
  password: string;
};

// Data yang diperlukan untuk login
export type DataLogin = {
  email: string;
  password: string;
};

// Memeriksa data registrasi
export const periksaRegistrasi = (data: unknown): string[] => {
  const kesalahan: string[] = [];

  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return ["Body harus berupa objek JSON"];
  }

  const input = data as Record<string, unknown>;

  if (
    typeof input.nim !== "string" ||
    !/^\d{12}$/.test(input.nim.trim())
  ) {
    kesalahan.push("NIM harus terdiri dari 12 digit angka");
  }

  if (
    typeof input.nama !== "string" ||
    input.nama.trim().length < 2
  ) {
    kesalahan.push("Nama minimal terdiri dari 2 karakter");
  }

  if (
    typeof input.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
  ) {
    kesalahan.push("Format email tidak valid");
  }

  if (
    typeof input.password !== "string" ||
    input.password.length < 8
  ) {
    kesalahan.push("Password minimal 8 karakter");
  }

  return kesalahan;
};

// Memeriksa data login
export const periksaLogin = (data: unknown): string[] => {
  const kesalahan: string[] = [];

  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return ["Body harus berupa objek JSON"];
  }

  const input = data as Record<string, unknown>;

  if (
    typeof input.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())
  ) {
    kesalahan.push("Format email tidak valid");
  }

  if (
    typeof input.password !== "string" ||
    input.password.length === 0
  ) {
    kesalahan.push("Password wajib diisi");
  }

  return kesalahan;
};