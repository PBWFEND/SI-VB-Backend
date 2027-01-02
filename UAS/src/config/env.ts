import "dotenv/config";
type NodeEnvironment = "development" | "test" | "production";
type LogLevel = "debug" | "info" | "warn" | "error";

const kesalahan: string[] = [];

function bacaPort(nilai: string | undefined): number {
  const port = Number(nilai ?? 3015);

  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    kesalahan.push("PORT harus bilangan bulat antara 1 sampai 65535");
    return 3015;
  }

  return port;
}

function bacaPilihan<T extends string>(
  nilai: string | undefined,
  pilihan: readonly T[],
  nilaiDefault: T,
  nama: string,
): T {
  const hasil = nilai ?? nilaiDefault;

  if (!pilihan.includes(hasil as T)) {
    kesalahan.push(`${nama} tidak valid. Pilihan: ${pilihan.join(", ")}`);
    return nilaiDefault;
  }

  return hasil as T;
}

const nodeEnv = bacaPilihan(
  process.env.NODE_ENV,
  ["development", "test", "production"] as const,
  "development",
  "NODE_ENV",
);

const logLevel = bacaPilihan(
  process.env.LOG_LEVEL,
  ["debug", "info", "warn", "error"] as const,
  "info",
  "LOG_LEVEL",
);

const port = bacaPort(process.env.PORT);

const databaseUrl =
  process.env.DATABASE_URL ?? "file:./prisma/dev-uas.db";

if (databaseUrl.trim() === "") {
  kesalahan.push("DATABASE_URL tidak boleh kosong");
}

const corsOrigin = (
  process.env.CORS_ORIGIN ?? "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const jwtSecret = process.env.JWT_SECRET ?? "";

if (jwtSecret.length < 32) {
  kesalahan.push("JWT_SECRET wajib minimal 32 karakter");
}

if (kesalahan.length > 0) {
  throw new Error(
    `Konfigurasi environment tidak valid:\n- ${kesalahan.join("\n- ")}`,
  );
}

export const env = Object.freeze({
  NODE_ENV: nodeEnv,
  PORT: port,
  DATABASE_URL: databaseUrl,
  LOG_LEVEL: logLevel,
  CORS_ORIGIN: corsOrigin,
  JWT_SECRET: jwtSecret,
});
