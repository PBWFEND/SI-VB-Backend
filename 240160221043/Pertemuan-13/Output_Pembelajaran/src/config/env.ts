type LogLevel = "debug" | "info" | "warn" | "error";

const port = Number(process.env.PORT || 3012);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error(
    `Konfigurasi PORT tidak valid: "${process.env.PORT}". PORT harus berupa angka antara 1 sampai 65535.`,
  );
}

const logLevel = process.env.LOG_LEVEL || "info";

const validLogLevels: LogLevel[] = [
  "debug",
  "info",
  "warn",
  "error",
];

if (!validLogLevels.includes(logLevel as LogLevel)) {
  throw new Error(
    `Konfigurasi LOG_LEVEL tidak valid: "${logLevel}". Gunakan debug, info, warn, atau error.`,
  );
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Konfigurasi DATABASE_URL wajib diisi.");
}

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET wajib diisi dan minimal 32 karakter.");
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d";

export const env = {
  PORT: port,
  LOG_LEVEL: logLevel as LogLevel,
  DATABASE_URL: databaseUrl,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
};