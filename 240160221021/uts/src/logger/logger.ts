// Logger JSON satu baris per kejadian, nilai sensitif disamarkan
import { konfigurasi } from "../config/env.ts";

type Tingkat = "debug" | "info" | "warn" | "error";
type Konteks = Record<string, unknown>;

const BOBOT = { debug: 10, info: 20, warn: 30, error: 40 };
const KUNCI_SENSITIF = ["password", "passwordhash", "katasandi", "token", "authorization", "secret", "cookie"];

const redaksi = (nilai: unknown): unknown => {
  if (nilai === null || typeof nilai !== "object") return nilai;
  if (Array.isArray(nilai)) return nilai.map(redaksi);
  return Object.fromEntries(
    Object.entries(nilai).map(([kunci, isi]) => [
      kunci,
      KUNCI_SENSITIF.includes(kunci.toLowerCase()) ? "[REDACTED]" : redaksi(isi),
    ]),
  );
};

const tulis = (tingkat: Tingkat, pesan: string, konteks: Konteks = {}) => {
  if (BOBOT[tingkat] < BOBOT[konfigurasi.logLevel]) return;
  const baris = JSON.stringify({ waktu: new Date().toISOString(), tingkat, pesan, ...(redaksi(konteks) as Konteks) });
  const tujuan = tingkat === "warn" || tingkat === "error" ? process.stderr : process.stdout;
  tujuan.write(`${baris}\n`);
};

export const logger = {
  debug: (pesan: string, konteks?: Konteks) => tulis("debug", pesan, konteks),
  info: (pesan: string, konteks?: Konteks) => tulis("info", pesan, konteks),
  warn: (pesan: string, konteks?: Konteks) => tulis("warn", pesan, konteks),
  error: (pesan: string, konteks?: Konteks) => tulis("error", pesan, konteks),
};
