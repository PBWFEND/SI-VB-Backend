import type { ErrorRequestHandler, RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, "NOT_FOUND", `Endpoint ${req.method} ${req.path} tidak ditemukan`));
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let statusCode = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "Terjadi kesalahan pada server";
  let details: unknown;

  if (err instanceof HttpError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    code = "VALIDATION_ERROR";
    message = "Data yang dikirim tidak valid";
    details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = 409;
      code = "CONFLICT";
      message = "Data dengan nilai unik tersebut sudah terdaftar";
    } else if (err.code === "P2025") {
      statusCode = 404;
      code = "NOT_FOUND";
      message = "Data tidak ditemukan";
    }
  }

  const requestId = res.locals.requestId;
  console.error(JSON.stringify({
    level: "error",
    requestId,
    method: req.method,
    path: req.path,
    statusCode,
    code,
    message
  }));

  res.status(statusCode).json({
    success: false,
    error: { code, message, ...(details ? { details } : {}) },
    requestId
  });
};
