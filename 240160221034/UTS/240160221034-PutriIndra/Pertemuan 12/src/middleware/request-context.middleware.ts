
import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";
import { logger } from "../logger/logger.ts";

export const requestContext: RequestHandler = (
  request,
  response,
  next,
) => {
  const requestId = randomUUID();
  const mulai = Date.now();

  response.setHeader("X-Request-Id", requestId);

  response.on("finish", () => {
    const durationMs = Date.now() - mulai;

    logger.info("Request selesai", {
      requestId,
      method: request.method,
      path: request.originalUrl,
      statusCode: response.statusCode,
      durationMs,
    });
  });

  next();
};
