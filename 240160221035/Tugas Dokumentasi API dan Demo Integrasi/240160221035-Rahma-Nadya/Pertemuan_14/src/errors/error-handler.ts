import type { ErrorRequestHandler, Request } from "express";
import { AppError } from "./app-error.js";
import { logger } from "../logger/logger.js";

interface ErrorPayload {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
  isOperational: boolean;
}

interface BodyParserLikeError {
  type?: string;
  status?: number;
  statusCode?: number;
}

interface PrismaLikeError {
  code?: string;
  meta?: Record<string, unknown>;
}

function fromBodyParser(err: unknown): ErrorPayload | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const e = err as BodyParserLikeError;

  if (e.type === "entity.parse.failed") {
    return {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Body JSON tidak valid",
      isOperational: true,
    };
  }

  if (e.type === "entity.too.large" || e.status === 413 || e.statusCode === 413) {
    return {
      statusCode: 413,
      code: "VALIDATION_ERROR",
      message: "Ukuran body melebihi batas yang diizinkan",
      isOperational: true,
    };
  }

  return undefined;
}

function fromPrisma(err: unknown): ErrorPayload | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const e = err as PrismaLikeError;
  if (typeof e.code !== "string") return undefined;

  if (e.code === "P2002") {
    return {
      statusCode: 409,
      code: "CONFLICT",
      message: "Data dengan nilai unik tersebut sudah ada",
      details: e.meta?.target ? { target: e.meta.target } : undefined,
      isOperational: true,
    };
  }

  if (e.code === "P2025") {
    return {
      statusCode: 404,
      code: "NOT_FOUND",
      message: "Resource tidak ditemukan",
      isOperational: true,
    };
  }

  return undefined;
}

function mapError(err: unknown): ErrorPayload {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
      isOperational: err.isOperational,
    };
  }

  const bodyErr = fromBodyParser(err);
  if (bodyErr) return bodyErr;

  const prismaErr = fromPrisma(err);
  if (prismaErr) return prismaErr;

  return {
    statusCode: 500,
    code: "INTERNAL",
    message: "Terjadi kesalahan internal server",
    isOperational: false,
  };
}

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const requestId = (req as Request & { requestId?: string }).requestId ?? "-";
  const isProd = process.env.NODE_ENV === "production";
  const payload = mapError(err);

  const safeMessage =
    isProd && !payload.isOperational ? "Terjadi kesalahan internal server" : payload.message;

  const context = {
    requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode: payload.statusCode,
    code: payload.code,
    ...(err instanceof Error ? { errorName: err.name } : {}),
  };

  if (payload.statusCode >= 500) {
    logger.error("request gagal", {
      ...context,
      stack: err instanceof Error ? err.stack : undefined,
    });
  } else {
    logger.warn("request ditolak", context);
  }

  res.status(payload.statusCode).json({
    success: false,
    code: payload.code,
    message: safeMessage,
    ...(payload.details !== undefined && !(isProd && !payload.isOperational)
      ? { details: payload.details }
      : {}),
    requestId,
  });
};
