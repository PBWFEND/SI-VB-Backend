// Menjalankan server dan menghentikannya secara terkendali
import { app, prisma } from "./app.ts";
import { konfigurasi } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

// Di Express 5, callback listen menerima error bila server gagal start
const server = app.listen(konfigurasi.port, (error?: Error) => {
  if (error) {
    logger.error("server gagal dijalankan", { port: konfigurasi.port, pesan: error.message });
    process.exit(1);
  }
  logger.info("server berjalan", {
    port: konfigurasi.port,
    lingkungan: konfigurasi.nodeEnv,
    tingkatLog: konfigurasi.logLevel,
  });
});

const tutupDenganAman = (sinyal: string) => {
  logger.info("sinyal penghentian diterima", { sinyal });

  const batasWaktu = setTimeout(() => {
    logger.error("penghentian melebihi batas waktu, proses dihentikan paksa", { sinyal });
    process.exit(1);
  }, konfigurasi.shutdownTimeoutMs);
  batasWaktu.unref();

  server.close(() => {
    void prisma.$disconnect().finally(() => {
      clearTimeout(batasWaktu);
      logger.info("server berhenti dengan bersih", { sinyal });
      process.exit(0);
    });
  });
};

process.once("SIGINT", () => tutupDenganAman("SIGINT"));
process.once("SIGTERM", () => tutupDenganAman("SIGTERM"));

process.on("unhandledRejection", (alasan) => {
  logger.error("promise ditolak tanpa penanganan", { pesan: alasan instanceof Error ? alasan.message : String(alasan) });
});

// Keadaan proses tidak bisa dipercaya lagi, jadi dihentikan
process.on("uncaughtException", (error) => {
  logger.error("exception tidak tertangkap, proses dihentikan", { pesan: error.message, stack: error.stack });
  void prisma.$disconnect().finally(() => process.exit(1));
});
