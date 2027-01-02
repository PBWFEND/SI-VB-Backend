import "dotenv/config";
import { app } from "./app.ts";
import { prisma } from "./client.ts";
import { env } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

// Menjalankan server
const server = app.listen(env.PORT, () => {
  logger.info("Server berhasil dijalankan", {
    port: env.PORT,
    environment: env.NODE_ENV,
  });
});

// Mencegah shutdown dijalankan berulang kali
let sedangShutdown = false;

// Menghentikan server dengan aman
const shutdown = (signal: string) => {
  if (sedangShutdown) return;

  sedangShutdown = true;

  logger.info("Server menerima sinyal penghentian", { signal });

  const batasWaktu = setTimeout(() => {
    logger.error("Shutdown melewati batas waktu 10 detik");
    process.exit(1);
  }, 10000);

  server.close(async (error) => {
    try {
      await prisma.$disconnect();

      clearTimeout(batasWaktu);

      if (error) {
        logger.error("Terjadi kesalahan saat shutdown", {
          error: error.message,
        });
        process.exit(1);
      }

      logger.info("Server berhasil dihentikan dengan aman");
      process.exit(0);
    } catch (kesalahan) {
      logger.error("Gagal menutup koneksi database", {
        error: String(kesalahan),
      });

      process.exit(1);
    }
  });
};

// Menangani sinyal penghentian
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Mencatat Promise yang tidak tertangani
process.on("unhandledRejection", (alasan) => {
  logger.error("Unhandled promise rejection", {
    error: String(alasan),
  });
});

// Menangani kesalahan yang tidak tertangkap
process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    error: error.message,
    stack: error.stack,
  });

  shutdown("uncaughtException");
});