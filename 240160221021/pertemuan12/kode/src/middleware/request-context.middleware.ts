// X-Request-Id dan log akses beserta durasi
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { RequestHandler } from "express";
import { logger } from "../logger/logger.ts";

export const beriRequestId: RequestHandler = (_request, response, next) => {
  response.locals.requestId = randomUUID();
  response.setHeader("X-Request-Id", response.locals.requestId);
  next();
};

export const catatAkses: RequestHandler = (request, response, next) => {
  const mulai = performance.now();
  // Query string dibuang agar nilai sensitif di URL tidak ikut tercatat
  const path = request.originalUrl.split("?")[0];
  response.on("finish", () => {
    logger.info("request selesai", {
      requestId: response.locals.requestId,
      method: request.method,
      path,
      status: response.statusCode,
      durasiMs: Math.round((performance.now() - mulai) * 100) / 100,
    });
  });
  next();
};
