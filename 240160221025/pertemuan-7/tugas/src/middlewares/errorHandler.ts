import { Request, Response, NextFunction } from "express";

export interface AppError extends Error {
  status?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("[ERROR]", err.message);

  // Prisma known error (P2025 = record not found)
  if (err.constructor.name === "PrismaClientKnownRequestError") {
    return res.status(400).json({
      status: "error",
      message: "Permintaan tidak valid (Prisma error)",
    });
  }

  const status = err.status || 500;
  res.status(status).json({
    status: "error",
    message: err.message || "Internal Server Error",
  });
}