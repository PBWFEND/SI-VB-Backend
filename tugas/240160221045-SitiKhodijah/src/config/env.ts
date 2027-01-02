import "dotenv/config";

function required(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Konfigurasi ${name} wajib diisi.`);
  }

  return value;
}

const databaseUrl = required("DATABASE_URL");
const jwtSecret = required("JWT_SECRET");
const portValue = process.env.PORT || "3008";
const port = Number(portValue);
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "15m";
const logLevel = (process.env.LOG_LEVEL || "info").toLowerCase();

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT harus berupa angka antara 1 sampai 65535.");
}

if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET minimal harus 32 byte.");
}

if (!/^(file:|libsql:|https?:\/\/)/i.test(databaseUrl)) {
  throw new Error("DATABASE_URL memiliki format yang tidak didukung.");
}

if (!/^\d+(s|m|h|d)$/i.test(jwtExpiresIn)) {
  throw new Error("JWT_EXPIRES_IN harus menggunakan format seperti 15m atau 1h.");
}

if (!["debug", "info", "warn", "error"].includes(logLevel)) {
  throw new Error("LOG_LEVEL harus debug, info, warn, atau error.");
}

export const env = {
  DATABASE_URL: databaseUrl,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  PORT: port,
  LOG_LEVEL: logLevel,
};
