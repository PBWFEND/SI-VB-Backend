import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error.js";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

export const notFoundHandler = (req: Request, res: Response) => {
  const requestId = req.id || (req.headers["x-request-id"] as string) || "unknown";
  res.status(404).json({
    status: "error",
    code: "NOT_FOUND",
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
    requestId,
  });
};

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) => {
  const requestId = req.id || (req.headers["x-request-id"] as string) || "unknown";

  // 1. AppError (error operasional yang diharapkan dari aplikasi)
  if (error instanceof AppError) {
    logger.warn(`Operational AppError: ${error.message}`, {
      requestId,
      code: error.code,
      statusCode: error.statusCode,
      path: req.originalUrl,
      method: req.method,
      details: error.details,
    });

    res.status(error.statusCode).json({
      status: "error",
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
      requestId,
    });
    return;
  }

  // 2. SyntaxError dari body-parser (JSON parsing rusak)
  if (error instanceof SyntaxError && "body" in error) {
    logger.warn("Payload JSON rusak / tidak valid", {
      requestId,
      code: "BAD_REQUEST",
      path: req.originalUrl,
    });

    res.status(400).json({
      status: "error",
      code: "BAD_REQUEST",
      message: "Format JSON tidak valid",
      requestId,
    });
    return;
  }

  // 3. Payload terlalu besar (status 413 dari body-parser)
  if (
    error instanceof Error &&
    (("status" in error && (error as { status?: number }).status === 413) ||
      ("statusCode" in error &&
        (error as { statusCode?: number }).statusCode === 413) ||
      ("type" in error &&
        (error as { type?: string }).type === "entity.too.large"))
  ) {
    logger.warn("Payload melebihi batas ukuran", {
      requestId,
      code: "PAYLOAD_TOO_LARGE",
      path: req.originalUrl,
    });

    res.status(413).json({
      status: "error",
      code: "PAYLOAD_TOO_LARGE",
      message: "Ukuran permintaan melebihi batas yang diizinkan (maks 10 KB)",
      requestId,
    });
    return;
  }

  // 4. Pemetaan Error Database Prisma
  if (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  ) {
    const prismaCode = (error as { code: string }).code;

    // P2002: Unique constraint failed
    if (prismaCode === "P2002") {
      logger.warn("Prisma error: P2002 Unique constraint failed", {
        requestId,
        prismaCode,
        meta: (error as { meta?: unknown }).meta,
      });

      res.status(409).json({
        status: "error",
        code: "CONFLICT",
        message: "Data sudah ada (duplikasi data unik)",
        requestId,
      });
      return;
    }

    // P2025: Record not found
    if (prismaCode === "P2025") {
      logger.warn("Prisma error: P2025 Record not found", {
        requestId,
        prismaCode,
      });

      res.status(404).json({
        status: "error",
        code: "NOT_FOUND",
        message: "Data yang diminta tidak ditemukan di database",
        requestId,
      });
      return;
    }

    // P2003: Foreign key constraint failed
    if (prismaCode === "P2003") {
      logger.warn("Prisma error: P2003 Foreign key constraint failed", {
        requestId,
        prismaCode,
      });

      res.status(409).json({
        status: "error",
        code: "CONFLICT",
        message: "Operasi gagal karena data terkait dengan entitas lain",
        requestId,
      });
      return;
    }

    // P2034: Transaction failed due to write conflict or deadlock
    if (prismaCode === "P2034") {
      logger.warn("Prisma error: P2034 Transaction write conflict", {
        requestId,
        prismaCode,
      });

      res.status(409).json({
        status: "error",
        code: "CONFLICT",
        message: "Terjadi konflik transaksi bersamaan, silakan coba lagi",
        requestId,
      });
      return;
    }
  }

  // 5. Error Internal yang tidak terduga (Internal Server Error)
  logger.error(
    "Unhandled Internal Server Error",
    {
      requestId,
      path: req.originalUrl,
      method: req.method,
    },
    error
  );

  const isDev = env.NODE_ENV === "development";
  res.status(500).json({
    status: "error",
    code: "INTERNAL_SERVER_ERROR",
    message: isDev && error instanceof Error
      ? error.message
      : "Terjadi kesalahan internal pada server",
    ...(isDev && error instanceof Error ? { stack: error.stack } : {}),
    requestId,
  });
};
