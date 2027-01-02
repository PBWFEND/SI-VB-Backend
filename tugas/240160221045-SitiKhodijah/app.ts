import express, { type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";

import bukuRoutes from "./src/routes/buku.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import protectedRoutes from "./src/routes/protected.routes.js";

import { requestContext } from "./src/middleware/request-context.middleware.js";
import { AppError, createError } from "./src/errors/app-error.js";
import { mapDatabaseError } from "./src/errors/database-error.js";
import { logger } from "./src/logger/logger.js";

const app = express();

// Request ID dan pencatatan durasi request
app.use(requestContext);

// Security headers
app.use(helmet());

// CORS: hanya origin yang terdaftar
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
    exposedHeaders: ["X-Request-Id"],
  })
);

// Batas ukuran request body
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API Perpustakaan berjalan",
  });
});

// Routes Buku
app.use("/api/buku", bukuRoutes);

// Routes Autentikasi
app.use("/auth", authRoutes);

// Routes yang membutuhkan JWT
app.use("/protected", protectedRoutes);

// Route tidak ditemukan
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(createError.notFound("Endpoint tidak ditemukan."));
});

// Centralized error handler
app.use(
  (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const errorType =
      typeof err === "object" && err !== null && "type" in err
        ? err.type
        : undefined;

    let appError: AppError;

    if (errorType === "entity.too.large") {
      appError = new AppError(
        "Ukuran request terlalu besar.",
        413,
        "BAD_REQUEST"
      );
    } else if (errorType === "entity.parse.failed") {
      appError = createError.badRequest("Format JSON tidak valid.");
    } else if (err instanceof AppError) {
      appError = err;
    } else {
      appError = mapDatabaseError(err) ?? createError.internal();
    }

    const requestId = res.locals.requestId;

    if (appError.isOperational) {
      logger.warn("Request gagal", {
        requestId,
        errorCode: appError.code,
        statusCode: appError.statusCode,
        message: appError.message,
      });
    } else {
      logger.error("Terjadi kesalahan internal", {
        requestId,
        errorCode: appError.code,
        statusCode: appError.statusCode,
        error: err instanceof Error ? err.message : "Unknown error",
        stack: err instanceof Error ? err.stack : undefined,
      });
    }

    res.status(appError.statusCode).json({
      success: false,
      code: appError.code,
      message: appError.message,
      requestId,
    });
  }
);

export default app;
