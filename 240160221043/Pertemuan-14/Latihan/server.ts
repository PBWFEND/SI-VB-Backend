import "dotenv/config";
import app from "./app.ts";
import { prisma } from "./client.ts";
import { env } from "./src/config/env.ts";
import { logger } from "./src/logger/logger.ts";

const server = app.listen(env.PORT, () => {
  logger.info("WarungKu API berhasil dijalankan", {
    port: env.PORT,
    environment: process.env.NODE_ENV || "development",
  });
});

let isShuttingDown = false;

const shutdown = (signal: string) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info("Memulai graceful shutdown", { signal });

  server.close(async (error) => {
    if (error) {
      logger.error("Gagal menutup HTTP server", {
        message: error.message,
      });
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();
      logger.info("Koneksi database berhasil ditutup");
    } catch (dbError) {
      logger.error("Gagal menutup koneksi database", {
        message:
          dbError instanceof Error ? dbError.message : "Unknown error",
      });
      process.exitCode = 1;
    }

    process.exit();
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));