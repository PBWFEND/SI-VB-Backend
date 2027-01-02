import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { logger } from "../logger/logger.js";

export function requestContext(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const requestId = randomUUID();
  const startedAt = Date.now();

  res.setHeader("X-Request-Id", requestId);
  res.locals.requestId = requestId;

  res.on("finish", () => {
    logger.info("HTTP request selesai", {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
}
