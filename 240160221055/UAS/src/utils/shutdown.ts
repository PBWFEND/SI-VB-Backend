import type { Server } from "node:http";
import prisma from "../../client.js";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

let shuttingDown = false;

export function isShuttingDown(): boolean {
  return shuttingDown;
}

export function setupGracefulShutdown(server: Server) {
  const shutdown = async (signal: string) => {
    if (shuttingDown) {
      logger.warn(`Shutdown telah berjalan, mengabaikan sinyal ${signal} berikutnya`);
      return;
    }
    shuttingDown = true;

    const batasTutupMs = env.BATAS_TUTUP_MS;

    logger.info(`Menerima sinyal ${signal}, memulai penghentian terkendali (graceful shutdown)...`, {
      signal,
      batasTutupMs,
    });

    // Atur batas waktu penghentian paksa sesuai BATAS_TUTUP_MS
    const forceExitTimer = setTimeout(() => {
      logger.error(
        `Batas waktu graceful shutdown terlampaui (${batasTutupMs}ms), menghentikan proses secara paksa!`,
        { signal, batasTutupMs }
      );
      process.exit(1);
    }, batasTutupMs);
    forceExitTimer.unref();

    try {
      // 1. Hentikan penerimaan koneksi HTTP baru dan tunggu request aktif selesai
      const closePromise = new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) {
            reject(err);
          } else {
            logger.info("Server HTTP berhasil ditutup (tidak menerima request baru)");
            resolve();
          }
        });
      });
      server.closeIdleConnections?.();
      await closePromise;

      // 2. Putus koneksi database Prisma
      await prisma.$disconnect();
      logger.info("Koneksi database Prisma berhasil ditutup");

      clearTimeout(forceExitTimer);
      logger.info("Penghentian terkendali selesai. Proses keluar dengan aman.");
      process.exit(0);
    } catch (error) {
      clearTimeout(forceExitTimer);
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
