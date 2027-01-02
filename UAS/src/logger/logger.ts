
import { env } from "../config/env.ts";

type Level = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

const urutanLevel: Record<Level, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const daftarRahasia = [
  "password",
  "passwordhash",
  "token",
  "authorization",
  "secret",
  "apikey",
];

function samarkan(data: unknown): unknown {
  if (Array.isArray(data)) {
    return data.map(samarkan);
  }

  if (data === null || typeof data !== "object") {
    return data;
  }

  const hasil: Record<string, unknown> = {};

  for (const [kunci, nilai] of Object.entries(data)) {
    const namaKunci = kunci.toLowerCase();

    hasil[kunci] = daftarRahasia.some((rahasia) =>
      namaKunci.includes(rahasia),
    )
      ? "[REDACTED]"
      : samarkan(nilai);
  }

  return hasil;
}

function tulisLog(
  level: Level,
  pesan: string,
  konteks: LogContext = {},
): void {
  if (urutanLevel[level] < urutanLevel[env.LOG_LEVEL]) {
    return;
  }

  const catatan = {
    waktu: new Date().toISOString(),
    tingkat: level,
    pesan,
    konteks: samarkan(konteks),
  };

  const output = JSON.stringify(catatan);

  if (level === "warn" || level === "error") {
    console.error(output);
  } else {
    console.log(output);
  }
}

export const logger = {
  debug: (pesan: string, konteks?: LogContext) =>
    tulisLog("debug", pesan, konteks),

  info: (pesan: string, konteks?: LogContext) =>
    tulisLog("info", pesan, konteks),

  warn: (pesan: string, konteks?: LogContext) =>
    tulisLog("warn", pesan, konteks),

  error: (pesan: string, konteks?: LogContext) =>
    tulisLog("error", pesan, konteks),
};
