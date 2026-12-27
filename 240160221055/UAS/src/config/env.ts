import "dotenv/config";
import type { LogLevel } from "../utils/logger.js";

export interface EnvConfig {
  PORT: number;
  NODE_ENV: "development" | "production" | "test";
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CORS_ORIGIN: string[];
  ALLOWED_ORIGINS: string[];
  LOG_LEVEL: LogLevel;
  BATAS_TUTUP_MS: number;
}

export function bacaKonfigurasi(exitOnError = true): EnvConfig {
  const errors: string[] = [];

  // 1. DATABASE_URL
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    errors.push("DATABASE_URL wajib diisi (contoh: 'file:./dev.db')");
  } else if (!databaseUrl.startsWith("file:")) {
    errors.push(
      `DATABASE_URL harus menggunakan SQLite file URL (contoh: 'file:./dev.db'), diterima: '${databaseUrl}'`
    );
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
      `JWT_EXPIRES_IN harus menggunakan format durasi yang valid (contoh: 15m, 1h, atau 1d), diterima: '${jwtExpiresIn}'`
    );
  }

  // 4. PORT
  const rawPort = process.env.PORT ?? "3000";
  const port = Number(rawPort);
  if (rawPort.trim() === "" || isNaN(port) || !Number.isInteger(port) || port <= 0 || port > 65535) {
    errors.push(`PORT harus berupa integer antara 1 dan 65535, diterima: '${rawPort}'`);
  }

  // 5. NODE_ENV
  const rawNodeEnv = process.env.NODE_ENV || "development";
  const validNodeEnvs = ["development", "production", "test"];
  if (!validNodeEnvs.includes(rawNodeEnv)) {
    errors.push(`NODE_ENV harus salah satu dari: ${validNodeEnvs.join(", ")}, diterima: '${rawNodeEnv}'`);
  }

  // Tolak nilai placeholder JWT_SECRET pada mode production
  if (rawNodeEnv === "production" && jwtSecret === "SECRET_ACAK_MILIK_SENDIRI") {
    errors.push(
      "JWT_SECRET tidak boleh menggunakan nilai contoh bawaan ('SECRET_ACAK_MILIK_SENDIRI') pada mode production"
    );
  }

  // 6. LOG_LEVEL
  const rawLogLevel = (process.env.LOG_LEVEL || "info").toLowerCase();
  const validLogLevels: LogLevel[] = ["debug", "info", "warn", "error"];
  if (!validLogLevels.includes(rawLogLevel as LogLevel)) {
    errors.push(`LOG_LEVEL harus salah satu dari: ${validLogLevels.join(", ")}, diterima: '${process.env.LOG_LEVEL}'`);
  }

  // 7. CORS_ORIGIN (mendukung alias ALLOWED_ORIGINS untuk kompatibilitas)
  const rawOrigins = process.env.CORS_ORIGIN ?? process.env.ALLOWED_ORIGINS ?? "http://localhost:5173";
  const corsOrigins = rawOrigins
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  if (corsOrigins.length === 0) {
    errors.push("CORS_ORIGIN tidak boleh kosong (contoh: 'http://localhost:5173')");
  } else {
    for (const origin of corsOrigins) {
      try {
        const parsedOrigin = new URL(origin);
        if (
          !["http:", "https:"].includes(parsedOrigin.protocol) ||
          parsedOrigin.origin !== origin
        ) {
          errors.push(`CORS_ORIGIN tidak valid (harus berupa origin http/https tanpa path): '${origin}'`);
        }
      } catch {
        errors.push(`CORS_ORIGIN bukan URL yang valid: '${origin}'`);
      }
    }
  }

  // 8. BATAS_TUTUP_MS
  const rawBatasTutup = process.env.BATAS_TUTUP_MS ?? "10000";
  const batasTutupMs = Number(rawBatasTutup);
  if (
    rawBatasTutup.trim() === "" ||
    isNaN(batasTutupMs) ||
    !Number.isInteger(batasTutupMs) ||
    batasTutupMs <= 0
  ) {
    errors.push(
      `BATAS_TUTUP_MS harus berupa integer positif (ms), diterima: '${rawBatasTutup}'`
    );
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
    CORS_ORIGIN: corsOrigins,
    ALLOWED_ORIGINS: corsOrigins,
    LOG_LEVEL: rawLogLevel as LogLevel,
    BATAS_TUTUP_MS: batasTutupMs,
  };
}

export const validateEnv = bacaKonfigurasi;

export const env = bacaKonfigurasi(
  process.env.NODE_ENV !== "test" && !process.env.SKIP_ENV_EXIT
);
