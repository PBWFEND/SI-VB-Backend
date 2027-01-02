import express from "express";
import { prisma } from "./client.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { docsRoutes } from "./src/docs/docs.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";

import {
  helmetMiddleware,
  corsMiddleware,
} from "./src/middleware/security.middleware.ts";

import { requestContext } from "./src/middleware/request-context.middleware.ts";
import { notFoundHandler } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { logger } from "./src/logger/logger.ts";

const app = express();

app.disable("x-powered-by");

// Middleware untuk mencatat ID dan durasi setiap request
app.use(requestContext);

// Middleware keamanan
app.use(helmetMiddleware);
app.use(corsMiddleware);

// Membatasi ukuran body JSON maksimal 100 KB
app.use(express.json({ limit: "100kb" }));

// Endpoint informasi API
app.get("/", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "API Sistem Informasi Perpustakaan - UAS Pertemuan 16",
    data: {
      resource: "buku",
      endpoints: [
        "GET /api/buku",
        "GET /api/buku/:id",
        "POST /api/buku",
        "PATCH /api/buku/:id",
        "DELETE /api/buku/:id",
      ],
    },
  });
});

// Endpoint health check
app.get("/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "API berjalan",
    data: { status: "up" },
  });
});

// Endpoint readiness check
app.get("/ready", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    response.status(200).json({
      success: true,
      message: "Aplikasi siap menerima request",
      data: { status: "ready" },
    });
  } catch {
    response.status(503).json({
      success: false,
      message: "Database belum siap",
      data: { status: "not_ready" },
    });
  }
});

// Route buku
app.use("/api/buku", bukuRoutes);
app.use("/auth", authRoutes);

// Dokumentasi API
app.use(docsRoutes);

// Menangani endpoint yang tidak ditemukan
app.use(notFoundHandler);

// Menangani seluruh error aplikasi
app.use(errorHandler);

logger.info("Aplikasi Express berhasil dikonfigurasi");

export { app };
