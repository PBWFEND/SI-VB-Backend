import type { Server } from "node:http";
import { app } from "./app.ts";
import { ambilKonfigurasi, KonfigurasiError, type Konfigurasi } from "./src/config/env.ts";

const BATAS_TUTUP_MS = 10_000;

const bacaKonfigurasiAwal = (): Konfigurasi => {
  try {
    return ambilKonfigurasi();
  } catch (galat) {
    if (galat instanceof KonfigurasiError) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "konfigurasi tidak valid", masalah: galat.masalah })}\n`,
      );
      process.exit(1);
    }
    throw galat;
  }
};

const konfigurasi = bacaKonfigurasiAwal();

const server: Server = app.listen(konfigurasi.port, () => {
  process.stdout.write(
    `${JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "info",
      pesan: "server berjalan",
      port: konfigurasi.port,
      lingkungan: konfigurasi.lingkungan,
      versi: konfigurasi.versi,
    })}\n`,
  );
});

const tutupServer = (sinyal: NodeJS.Signals): void => {
  process.stdout.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "sinyal diterima", sinyal })}\n`,
  );
  const paksa = setTimeout(() => {
    process.stderr.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "penutupan melewati batas" })}\n`,
    );
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    clearTimeout(paksa);
    if (galat !== undefined && galat !== null) {
      process.stderr.write(
        `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "gagal menutup server", detail: galat.message })}\n`,
      );
      process.exit(1);
    }
    process.stdout.write(
      `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "info", pesan: "server berhenti" })}\n`,
    );
    process.exit(0);
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);

process.on("uncaughtException", (galat) => {
  process.stderr.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "uncaughtException", detail: galat.message })}\n`,
  );
  process.exit(1);
});

process.on("unhandledRejection", (alasan) => {
  const detail = alasan instanceof Error ? alasan.message : "nilai bukan Error";
  process.stderr.write(
    `${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "unhandledRejection", detail })}\n`,
  );
  process.exit(1);
});