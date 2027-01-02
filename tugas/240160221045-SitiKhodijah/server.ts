import { env } from "./src/config/env.js";
import app from "./app.js";
import { prisma } from "./client.js";
import { logger } from "./src/logger/logger.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(env.PORT, () => {
  logger.info("Server berhasil dijalankan", {
    port: env.PORT,
    healthCheck: `http://localhost:${env.PORT}/health`,
  });
});

let isShuttingDown = false;

async function shutdown(signal: string, exitCode = 0) {
  if (isShuttingDown) return;

  isShuttingDown = true;
  process.exitCode = exitCode;

  logger.info("Memulai graceful shutdown", { signal });

  const shutdownTimer = setTimeout(() => {
    logger.error("Graceful shutdown melewati batas waktu", {
      timeoutMs: SHUTDOWN_TIMEOUT_MS,
    });
    server.closeAllConnections();
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);

  server.close(async (error) => {
    if (error) {
      logger.error("Gagal menutup HTTP server", { error: error.message });
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();
      logger.info("Koneksi database berhasil diputus.");
    } catch (disconnectError) {
      logger.error("Gagal memutus koneksi database", {
        error: disconnectError instanceof Error
          ? disconnectError.message
          : String(disconnectError),
      });
      process.exitCode = 1;
    } finally {
      clearTimeout(shutdownTimer);
    }
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    error: reason instanceof Error ? reason.message : String(reason),
  });
  void shutdown("UNHANDLED_REJECTION", 1);
});

process.on("uncaughtException", (error) => {
  logger.error("Uncaught exception", {
    error: error.message,
    stack: error.stack,
  });
  void shutdown("UNCAUGHT_EXCEPTION", 1);
});
