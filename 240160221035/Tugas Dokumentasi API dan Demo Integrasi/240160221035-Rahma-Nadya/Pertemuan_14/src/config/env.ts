import type { LogLevel } from "../logger/logger.js";

export type NodeEnv = "development" | "test" | "production";

export interface AppConfig {
  readonly nodeEnv: NodeEnv;
  readonly port: number;
  readonly databaseUrl: string;
  readonly logLevel: LogLevel;
  readonly corsOrigin: readonly string[];
}

const VALID_NODE_ENV = new Set<NodeEnv>(["development", "test", "production"]);
const VALID_LOG_LEVEL = new Set<LogLevel>(["debug", "info", "warn", "error"]);

function readNodeEnv(): NodeEnv {
  const raw = process.env.NODE_ENV;
  const val = typeof raw === "string" ? raw.trim() : "";
  if (val === "") return "development";
  if (!VALID_NODE_ENV.has(val as NodeEnv)) {
    throw new Error(
      `Konfigurasi NODE_ENV harus development, test, atau production, diterima "${val}"`
    );
  }
  return val as NodeEnv;
}

function readPositiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  const val = typeof raw === "string" ? raw.trim() : "";
  if (val === "") return fallback;
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`Konfigurasi ${name} harus bilangan bulat positif, diterima "${val}"`);
  }
  return num;
}

function readNonEmptyString(name: string, fallback: string): string {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const val = raw.trim();
  if (val === "") {
    throw new Error(`Konfigurasi ${name} tidak boleh kosong`);
  }
  return val;
}

function readLogLevel(): LogLevel {
  const raw = process.env.LOG_LEVEL;
  const val = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (val === "") return "info";
  if (!VALID_LOG_LEVEL.has(val as LogLevel)) {
    throw new Error(
      `Konfigurasi LOG_LEVEL harus debug, info, warn, atau error, diterima "${val}"`
    );
  }
  return val as LogLevel;
}

function readCorsOrigins(): readonly string[] {
  const raw = process.env.CORS_ORIGIN;
  const val = typeof raw === "string" ? raw.trim() : "";
  const source = val === "" ? "http://localhost:5173" : val;
  const origins = source
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (origins.length === 0) {
    throw new Error("Konfigurasi CORS_ORIGIN tidak boleh kosong");
  }
  return Object.freeze(origins);
}

function loadConfig(): AppConfig {
  const config: AppConfig = {
    nodeEnv: readNodeEnv(),
    port: readPositiveInt("PORT", 3012),
    databaseUrl: readNonEmptyString("DATABASE_URL", "file:./prisma/dev.db"),
    logLevel: readLogLevel(),
    corsOrigin: readCorsOrigins(),
  };

  return Object.freeze(config);
}

export const config: AppConfig = loadConfig();

export const konfigurasi = config;
