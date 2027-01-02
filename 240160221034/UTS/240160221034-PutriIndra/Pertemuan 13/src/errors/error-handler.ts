import type { ErrorRequestHandler } from "express";
import { Prisma } from "../../prisma/generated/client.ts";
import { AppError } from "./app-error.ts";
import { logger } from "../logger/logger.ts";

export const errorHandler: ErrorRequestHandler = (
  error,
  request,
  response,
  _next,
) => {
  const requestId = response.getHeader("X-Request-Id")?.toString();

  let statusCode = 500;
  let code = "INTERNAL_ERROR";
  let message = "Terjadi kesalahan internal pada server";
  let details: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details;
  } else if (
    error instanceof Prisma.PrismaClientKnownRequestError
  ) {
    if (error.code === "P2002") {
      statusCode = 409;
      code = "CONFLICT";
      message = "Data dengan nilai unik tersebut sudah ada";
    } else if (error.code === "P2025") {
      statusCode = 404;
      code = "NOT_FOUND";
      message = "Resource tidak ditemukan";
    }
  } else if (error?.type === "entity.parse.failed") {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Body JSON tidak valid";
  } else if (error?.type === "entity.too.large") {
    statusCode = 413;
    code = "VALIDATION_ERROR";
    message = "Ukuran request body terlalu besar";
  }

  const konteks = {
    requestId,
    method: request.method,
    path: request.originalUrl,
    statusCode,
    errorName: error?.name,
    errorMessage: error?.message,
    stack: statusCode >= 500 ? error?.stack : undefined,
  };

  if (statusCode >= 500) {
    logger.error("Request gagal", konteks);
  } else {
    logger.warn("Request ditolak", konteks);
  }

  response.status(statusCode).json({
    success: false,
    code,
    message,
    ...(details !== undefined ? { details } : {}),
    requestId,
  });
};
