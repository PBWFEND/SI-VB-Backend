import "dotenv/config";
import type { LogLevel } from "../utils/logger.js";

export interface EnvConfig {
  PORT: number;
  NODE_ENV: "development" | "production" | "test";
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  ALLOWED_ORIGINS: string[];
  LOG_LEVEL: LogLevel;
}

export function validateEnv(exitOnError = true): EnvConfig {
  const errors: string[] = [];

  // 1. DATABASE_URL
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || databaseUrl.trim() === "") {
    errors.push("DATABASE_URL wajib diisi (contoh: 'file:./dev.db')");
  }

  // 2. JWT_SECRET
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.trim() === "") {
    errors.push("JWT_SECRET wajib diisi");
  } else if (jwtSecret.length < 16) {
    errors.push("JWT_SECRET harus memiliki panjang minimal 16 karakter demi keamanan");
  }

  // 3. JWT_EXPIRES_IN
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim();

  if (!jwtExpiresIn) {
    errors.push("JWT_EXPIRES_IN wajib diisi (contoh: '15m' atau '1d')");
  } else if (!/^[1-9]\d*(ms|s|m|h|d|w|y)$/i.test(jwtExpiresIn)) {
    errors.push(
      "JWT_EXPIRES_IN harus menggunakan format durasi yang valid (contoh: 15m, 1h, atau 1d)"
    );
  }

  // 4. PORT
  const rawPort = process.env.PORT || "3000";
  const port = Number(rawPort);
  if (isNaN(port) || !Number.isInteger(port) || port <= 0 || port > 65535) {
    errors.push(`PORT harus berupa integer antara 1 dan 65535, diterima: '${rawPort}'`);
  }

  // 5. NODE_ENV
  const rawNodeEnv = process.env.NODE_ENV || "development";
  const validNodeEnvs = ["development", "production", "test"];
  if (!validNodeEnvs.includes(rawNodeEnv)) {
    errors.push(`NODE_ENV harus salah satu dari: ${validNodeEnvs.join(", ")}, diterima: '${rawNodeEnv}'`);
  }

  // 6. LOG_LEVEL
  const rawLogLevel = (process.env.LOG_LEVEL || "info").toLowerCase();
  const validLogLevels: LogLevel[] = ["debug", "info", "warn", "error"];
  if (!validLogLevels.includes(rawLogLevel as LogLevel)) {
    errors.push(`LOG_LEVEL harus salah satu dari: ${validLogLevels.join(", ")}, diterima: '${process.env.LOG_LEVEL}'`);
  }

// 7. ALLOWED_ORIGINS
const rawOrigins = process.env.ALLOWED_ORIGINS || "http://localhost:5173";
const allowedOrigins = rawOrigins.split(",").map((o) => o.trim()).filter(Boolean);

for (const origin of allowedOrigins) {
  try {
    const parsedOrigin = new URL(origin);

    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      parsedOrigin.origin !== origin
    ) {
      errors.push(`ALLOWED_ORIGINS tidak valid: '${origin}'`);
    }
  } catch {
    errors.push(`ALLOWED_ORIGINS bukan URL yang valid: '${origin}'`);
  }
}

  if (errors.length > 0) {
    const errorMessage = [
      "============================================================",
      "[ENV_CONFIG_ERROR] Konfigurasi environment tidak valid:",
      ...errors.map((e) => ` - ${e}`),
      "============================================================",
    ].join("\n");

    console.error(errorMessage);

    if (exitOnError) {
      process.exit(1);
    } else {
      throw new Error(errorMessage);
    }
  }

  return {
    PORT: port,
    NODE_ENV: rawNodeEnv as "development" | "production" | "test",
    DATABASE_URL: databaseUrl!,
    JWT_SECRET: jwtSecret!,
    JWT_EXPIRES_IN: jwtExpiresIn!,
    ALLOWED_ORIGINS: allowedOrigins,
    LOG_LEVEL: rawLogLevel as LogLevel,
  };
}

export const env = validateEnv(process.env.NODE_ENV !== "test" && !process.env.SKIP_ENV_EXIT);
