// Pertemuan 15: membaca dan memeriksa environment. Semua masalah dikumpulkan sekaligus
export class KonfigurasiError extends Error {
  masalah: string[];
  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

export const bacaKonfigurasi = (env: Record<string, string | undefined>) => {
  const masalah: string[] = [];
  const bacaTeks = (nama: string, cadangan = "") => (env[nama] ?? "").trim() || cadangan;

  const bacaAngka = (nama: string, cadangan: number, maks = 2_147_483_647) => {
    const mentah = bacaTeks(nama, String(cadangan));
    const angka = Number(mentah);
    if (!Number.isInteger(angka) || angka <= 0 || angka > maks) {
      masalah.push(`${nama} harus bilangan bulat 1 sampai ${maks}, diterima "${mentah}"`);
    }
    return angka;
  };

  const bacaPilihan = <T extends string>(nama: string, pilihan: readonly T[], cadangan: T): T => {
    const mentah = bacaTeks(nama, cadangan);
    if (!(pilihan as readonly string[]).includes(mentah)) {
      masalah.push(`${nama} harus salah satu dari ${pilihan.join(", ")}, diterima "${mentah}"`);
    }
    return mentah as T;
  };

  const nodeEnv = bacaPilihan("NODE_ENV", ["development", "test", "production"] as const, "development");

  // Di production alamat database tidak boleh diam-diam memakai nilai cadangan
  if (nodeEnv === "production" && bacaTeks("DATABASE_URL") === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  // Nilai secret tidak ikut ditulis di pesan masalah
  const jwtSecret = bacaTeks("JWT_SECRET");
  if (Buffer.byteLength(jwtSecret) < 32) masalah.push("JWT_SECRET wajib diisi minimal 32 byte");

  const hasil = {
    nodeEnv,
    port: bacaAngka("PORT", 3008, 65535),
    databaseUrl: bacaTeks("DATABASE_URL", "file:./prisma/dev.db"),
    logLevel: bacaPilihan("LOG_LEVEL", ["debug", "info", "warn", "error"] as const, "info"),
    corsOrigin: bacaTeks("CORS_ORIGIN", "http://localhost:5173").split(",").map((item) => item.trim()).filter(Boolean),
    jwtSecret,
    jwtExpiresIn: bacaTeks("JWT_EXPIRES_IN", "15m"),
    rateWindowMs: bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
    rateMax: bacaAngka("RATE_LIMIT_MAX", 20),
    rateAuthMax: bacaAngka("RATE_LIMIT_AUTH_MAX", 5),
    rateTulisMax: bacaAngka("RATE_LIMIT_TULIS_MAX", 5),
    shutdownTimeoutMs: bacaAngka("SHUTDOWN_TIMEOUT_MS", 10_000),
  };

  if (masalah.length > 0) throw new KonfigurasiError(masalah);
  return Object.freeze(hasil);
};

// Akun pada URL database (kalau ada) tidak boleh tercetak
export const samarkanDatabaseUrl = (nilai: string) => nilai.replace(/^([a-z]+:\/\/)[^@/]+@/i, "$1***@");
