// Pertemuan 12: semua konfigurasi dibaca, divalidasi, dan dibekukan di satu tempat
import "dotenv/config";

const bacaTeks = (nama: string, cadangan: string) => (process.env[nama] ?? "").trim() || cadangan;

// Nilai salah menghentikan proses, tidak diam-diam diganti nilai cadangan
const bacaAngka = (nama: string, cadangan: number, maks = 2_147_483_647) => {
  const mentah = bacaTeks(nama, String(cadangan));
  const angka = Number(mentah);
  if (!Number.isInteger(angka) || angka <= 0 || angka > maks) {
    throw new Error(`Konfigurasi ${nama} harus bilangan bulat positif, diterima "${mentah}"`);
  }
  return angka;
};

const bacaPilihan = <T extends string>(nama: string, pilihan: readonly T[], cadangan: T): T => {
  const mentah = bacaTeks(nama, cadangan);
  if (!(pilihan as readonly string[]).includes(mentah)) {
    throw new Error(`Konfigurasi ${nama} harus salah satu dari ${pilihan.join(", ")}, diterima "${mentah}"`);
  }
  return mentah as T;
};

// Nilai secret tidak ikut ditulis di pesan error
const bacaSecret = () => {
  const secret = bacaTeks("JWT_SECRET", "");
  if (Buffer.byteLength(secret) < 32) {
    throw new Error("Konfigurasi JWT_SECRET wajib diisi minimal 32 byte");
  }
  return secret;
};

export const konfigurasi = Object.freeze({
  nodeEnv: bacaPilihan("NODE_ENV", ["development", "test", "production"] as const, "development"),
  port: bacaAngka("PORT", 3008, 65535),
  databaseUrl: bacaTeks("DATABASE_URL", "file:./prisma/dev.db"),
  logLevel: bacaPilihan("LOG_LEVEL", ["debug", "info", "warn", "error"] as const, "info"),
  corsOrigin: bacaTeks("CORS_ORIGIN", "http://localhost:5173").split(",").map((item) => item.trim()).filter(Boolean),
  jwtSecret: bacaSecret(),
  jwtExpiresIn: bacaTeks("JWT_EXPIRES_IN", "15m"),
  rateWindowMs: bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
  rateMax: bacaAngka("RATE_LIMIT_MAX", 20),
  rateAuthMax: bacaAngka("RATE_LIMIT_AUTH_MAX", 5),
  rateTulisMax: bacaAngka("RATE_LIMIT_TULIS_MAX", 5),
});
