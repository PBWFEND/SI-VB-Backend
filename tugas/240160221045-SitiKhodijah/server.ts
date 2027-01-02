import { env } from "./src/config/env.js";
import app from "./app.js";
import { prisma } from "./client.js";
import { logger } from "./src/logger/logger.js";

const server = app.listen(env.PORT, () => {
  logger.info("Server berhasil dijalankan", {
    port: env.PORT,
    healthCheck: `http://localhost:${env.PORT}/health`,
  });
});

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.info("Memulai graceful shutdown", { signal });

  server.close(async (error) => {
    if (error) {
      logger.error("Gagal menutup HTTP server", {
        error: error.message,
      });
    }

    try {
      await prisma.$disconnect();
      logger.info("Koneksi database berhasil diputus.");
      process.exitCode = error ? 1 : 0;
    } catch (disconnectError) {
      logger.error("Gagal memutus koneksi database", {
        error:
          disconnectError instanceof Error
            ? disconnectError.message
            : "Unknown error",
      });
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
