import "dotenv/config";

import express from "express";
import { config, konfigurasi } from "./config/env";
import { errorHandler } from "./errors/error-handler";
import prisma from "./lib/prisma";
import { logger } from "./logger/logger";
import { notFoundMiddleware } from "./middleware/not-found.middleware";
import { requestContextMiddleware } from "./middleware/request-context.middleware";
import authRoutes from "./routes/auth.routes";
import bukuRoutes from "./routes/buku.routes";

const app = express();

app.use(requestContextMiddleware);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => {
  res.json({ message: "API BookSpace berjalan!" });
});

app.use("/api/buku", bukuRoutes);
app.use("/api/auth", authRoutes);

app.use(notFoundMiddleware);
app.use(errorHandler);

const port = process.env.PORT ? konfigurasi.port : config.port;

const server = app.listen(port, () => {
  logger.info("Server berjalan", {
    port,
    env: config.nodeEnv,
  });
});

let isShuttingDown = false;

const shutdown = (signal: string, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info("Sinyal penghentian diterima", { signal });

  const timeout = setTimeout(() => {
    logger.error("Penghentian melebihi batas waktu, proses dihentikan paksa", { signal });
    process.exit(1);
  }, 10_000);

  timeout.unref();

  server.close(() => {
    void prisma
      .$disconnect()
      .catch((err: unknown) => {
        logger.error("Gagal menutup koneksi Prisma", {
          error: err instanceof Error ? err.message : String(err),
        });
      })
      .finally(() => {
        clearTimeout(timeout);
        logger.info("Server berhenti dengan bersih", { signal });
        process.exit(exitCode);
      });
  });
};

process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("SIGTERM", () => shutdown("SIGTERM", 0));

process.on("unhandledRejection", (reason: unknown) => {
  logger.error("Unhandled promise rejection", {
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : undefined,
  });
});

process.on("uncaughtException", (err: Error) => {
  logger.error("Uncaught exception", {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });
  shutdown("uncaughtException", 1);
});
