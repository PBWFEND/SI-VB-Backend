import type { Server } from "node:http";
import prisma from "../../client.js";
import { logger } from "./logger.js";

const SHUTDOWN_TIMEOUT_MS = 10000;

export function setupGracefulShutdown(server: Server) {
  let isShuttingDown = false;

  const shutdown = async (signal: string) => {
    if (isShuttingDown) {
      logger.warn(`Shutdown telah berjalan, mengabaikan sinyal ${signal} berikutnya`);
      return;
    }
    isShuttingDown = true;

    logger.info(`Menerima sinyal ${signal}, memulai penghentian terkendali (graceful shutdown)...`);

    // Atur batas waktu penghentian paksa jika ada koneksi yang menggantung (10 detik)
    const forceExitTimer = setTimeout(() => {
      logger.error("Batas waktu graceful shutdown terlampaui (10s), menghentikan proses secara paksa!");
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();

    try {
      // 1. Hentikan penerimaan koneksi HTTP baru
      await new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) {
            reject(err);
          } else {
            logger.info("Server HTTP berhasil ditutup (tidak menerima request baru)");
            resolve();
          }
        });
      });

      // 2. Putus koneksi database Prisma
      await prisma.$disconnect();
      logger.info("Koneksi database Prisma berhasil ditutup");

      logger.info("Penghentian terkendali selesai. Proses keluar dengan aman.");
      process.exit(0);
    } catch (error) {
      logger.error("Terjadi kesalahan saat proses shutdown", {}, error);
      process.exit(1);
    }
  };

  // Tangkap sinyal terminasi OS
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  // Tangkap uncaughtException: Wajib hentikan proses karena state memori tidak lagi dapat dipercaya
  process.on("uncaughtException", (error: Error) => {
    logger.error("FATAL: Terjadi uncaughtException! State aplikasi tidak aman, menghentikan server...", {}, error);
    shutdown("uncaughtException");
  });

  // Tangkap unhandledRejection: Log error untuk pelacakan async promise yang tidak di-catch
  process.on("unhandledRejection", (reason: unknown) => {
    logger.error("WARNING: Terjadi unhandledRejection pada Promise async", {
      reason: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  });
}
