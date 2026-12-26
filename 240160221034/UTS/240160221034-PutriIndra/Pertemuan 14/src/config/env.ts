
type NodeEnvironment = "development" | "test" | "production";
type LogLevel = "debug" | "info" | "warn" | "error";

function bacaPort(nilai: string | undefined): number {
 const port = Number(nilai ?? 3014);
 
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error("Konfigurasi PORT harus bilangan bulat positif");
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
    throw new Error(`Konfigurasi ${nama} tidak valid`);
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

const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

if (databaseUrl.trim() === "") {
  throw new Error("Konfigurasi DATABASE_URL tidak boleh kosong");
}

export const env = Object.freeze({
  NODE_ENV: nodeEnv,
  PORT: bacaPort(process.env.PORT),
  DATABASE_URL: databaseUrl,
  LOG_LEVEL: logLevel,
  CORS_ORIGIN: (
    process.env.CORS_ORIGIN ?? "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
});
