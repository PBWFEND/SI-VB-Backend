import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";
import { logger } from "../utils/logger";
import { Prisma } from "@prisma/client";

export function globalErrorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  let statusCode = 500;
  let message = "Terjadi kesalahan pada server";
  let code = "INTERNAL_ERROR";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 400;
      message = "Data sudah ada (Duplicate entry)";
      code = "CONFLICT";
    } else if (err.code === "P2025") {
      statusCode = 404;
      message = "Data tidak ditemukan";
      code = "NOT_FOUND";
    } else {
      statusCode = 400;
      message = `Database error: ${err.code}`;
      code = "DATABASE_ERROR";
    }
  }

  logger.error(message, {
    requestId: (req as any).requestId,
    method: req.method,
    url: req.originalUrl,
    body: req.body,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    code,
    message,
    requestId: (req as any).requestId,
  });
}