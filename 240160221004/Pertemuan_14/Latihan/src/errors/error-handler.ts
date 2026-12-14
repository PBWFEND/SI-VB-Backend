/**
 * Pertemuan 14 — Error handler terpusat.
 * Tujuan: mengubah AppError dan error tak terduga menjadi bentuk ResponsError.
 *
 * Instruksi 2: status 429 ditambahkan untuk membatasi laju request, meskipun
 * endpoint belum menerapkannya secara nyata. Ini adalah contoh dokumentasi
 * yang mendahului implementasi.
 */

import type { ErrorRequestHandler } from "express";
import { AppError } from "./app-error.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = (request as RequestBerId).requestId ?? "-";

  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
      requestId,
    });
    return;
  }

  // Instruksi 2: contoh pembatasan laju request (belum benar-benar dipicu)
  // Jika suatu saat ada middleware rate-limit, error akan dilempar sebagai AppError
  // dengan statusCode 429. Di sini kita hanya memastikan bentuk responsnya konsisten.
  response.status(500).json({
    success: false,
    code: "INTERNAL",
    message: "Terjadi kesalahan internal",
    requestId,
  });
};