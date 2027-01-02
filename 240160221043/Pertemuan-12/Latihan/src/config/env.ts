type LogLevel = "debug" | "info" | "warn" | "error";

const port = Number(process.env.PORT || 3012);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  throw new Error(
    `Konfigurasi PORT tidak valid: "${process.env.PORT}". PORT harus berupa angka antara 1–65535.`,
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

export const env = {
  PORT: port,
  LOG_LEVEL: logLevel as LogLevel,
};