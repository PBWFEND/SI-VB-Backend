export interface Konfigurasi {
  lingkungan: "development" | "test" | "production";
  nodeEnv: "development" | "test" | "production";
  port: number;
  versi: string;
  namaAplikasi: string;
  logLevel: "debug" | "info" | "warn" | "error";
  databaseUrl: string;
  corsOrigin: string;
}

export class KonfigurasiError extends Error {
  readonly masalah: string[];

  constructor(masalah: string[]) {
    super(`Konfigurasi tidak valid: ${masalah.join("; ")}`);
    this.name = "KonfigurasiError";
    this.masalah = masalah;
  }
}

export const samarkanDatabaseUrl = (nilai: string): string => {
  if (nilai === "") return "(belum diisi)";
  const pola = /^(?<skema>[a-z]+:\/\/)(?<akun>[^@/]+@)?(?<sisa>.*)$/i;
  const cocok = pola.exec(nilai);
  if (cocok?.groups === undefined) return nilai;
  const akun = cocok.groups.akun === undefined ? "" : "***@";
  return `${cocok.groups.skema}${akun}${cocok.groups.sisa}`;
};

export const bacaKonfigurasi = (env: NodeJS.ProcessEnv = process.env): Konfigurasi => {
  const masalah: string[] = [];

  const rawEnv = (env.NODE_ENV ?? "development").trim();
  const lingkungan =
    rawEnv === "development" || rawEnv === "test" || rawEnv === "production"
      ? rawEnv
      : undefined;
  if (!lingkungan) {
    masalah.push(`NODE_ENV tidak valid: "${rawEnv}"`);
  }

  const rawPort = (env.PORT ?? "3015").trim();
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    masalah.push(`PORT tidak valid: "${rawPort}"`);
  }

  const rawLog = (env.LOG_LEVEL ?? "info").trim().toLowerCase();
  const logLevel =
    rawLog === "debug" || rawLog === "info" || rawLog === "warn" || rawLog === "error"
      ? rawLog
      : undefined;
  if (!logLevel) {
    masalah.push(`LOG_LEVEL tidak valid: "${rawLog}"`);
  }

  const databaseUrl = (env.DATABASE_URL ?? "").trim();
  if (lingkungan === "production" && databaseUrl === "") {
    masalah.push("DATABASE_URL wajib diisi ketika NODE_ENV=production");
  }

  const rawCorsOrigin = (env.CORS_ORIGIN ?? "*").trim();
  const corsOrigin = rawCorsOrigin === "" ? "*" : rawCorsOrigin;

  if (masalah.length > 0) {
    throw new KonfigurasiError(masalah);
  }

  return Object.freeze({
    lingkungan: lingkungan!,
    nodeEnv: lingkungan!,
    port,
    versi: (env.APP_VERSION ?? "1.0.0").trim() || "1.0.0",
    namaAplikasi: (env.APP_NAME ?? "bookspace").trim() || "bookspace",
    logLevel: logLevel!,
    databaseUrl,
    corsOrigin,
  });
};

let cacheKonfigurasi: Konfigurasi | undefined;

const ambilKonfigurasiLazy = (): Konfigurasi => {
  if (!cacheKonfigurasi) {
    cacheKonfigurasi = bacaKonfigurasi();
  }
  return cacheKonfigurasi;
};

export const konfigurasi: Konfigurasi = new Proxy({} as Konfigurasi, {
  get(_target, prop, receiver) {
    const nilai = ambilKonfigurasiLazy();
    return Reflect.get(nilai, prop, receiver);
  },
});

export const config = konfigurasi;