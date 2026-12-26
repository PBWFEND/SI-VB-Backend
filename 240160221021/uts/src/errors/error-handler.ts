// Satu-satunya tempat yang menulis response error
import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { logger } from "../logger/logger.ts";
import { AppError, type KodeError } from "./app-error.ts";

type Muatan = { status: number; code: KodeError; message: string; details?: unknown };

const petakan = (error: unknown): Muatan => {
  if (error instanceof AppError) {
    return { status: error.statusCode, code: error.code, message: error.message, details: error.details };
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return { status: 409, code: "CONFLICT", message: "Data dengan nilai unik tersebut sudah ada" };
    if (error.code === "P2025") return { status: 404, code: "NOT_FOUND", message: "Resource tidak ditemukan" };
  }
  // Error dari parser body dan router membawa properti type atau status
  const { type, status } = (error ?? {}) as { type?: string; status?: number };
  if (type === "entity.parse.failed") return { status: 400, code: "VALIDATION_ERROR", message: "Body JSON tidak valid" };
  if (type === "entity.too.large") return { status: 413, code: "VALIDATION_ERROR", message: "Ukuran body melebihi batas" };
  if (status && status >= 400 && status < 500) return { status, code: "VALIDATION_ERROR", message: "Permintaan tidak valid" };

  return { status: 500, code: "INTERNAL", message: "Terjadi kesalahan pada server" };
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  const { status, code, message, details } = petakan(error);
  const requestId: string = response.locals.requestId ?? "-";
  const konteks = { requestId, status, code };

  // Detail internal hanya masuk log, tidak pernah ke client
  if (status >= 500) logger.error("request gagal", { ...konteks, stack: error instanceof Error ? error.stack : String(error) });
  else logger.warn("request ditolak", konteks);

  response.status(status).json({ success: false, code, message, ...(details !== undefined && { details }), requestId });
};
