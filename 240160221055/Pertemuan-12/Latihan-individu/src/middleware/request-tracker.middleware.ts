import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { logger } from "../utils/logger.js";

declare global {
  namespace Express {
    interface Request {
      id: string;
      startTime: number;
    }
  }
}

export function requestTracker(req: Request, res: Response, next: NextFunction) {
  // Ambil X-Request-Id dari header request atau generate UUID baru
  const incomingId = req.headers["x-request-id"];
  const requestId = typeof incomingId === "string" && incomingId.trim() !== ""
    ? incomingId
    : crypto.randomUUID();

  req.id = requestId;
  req.startTime = Date.now();

  // Set response header agar klien dapat melacak korelasi log
  res.setHeader("X-Request-Id", requestId);

  // Catat saat request selesai
  res.on("finish", () => {
    const durationMs = Date.now() - req.startTime;
    const statusCode = res.statusCode;

    const context = {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl || req.url,
      statusCode,
      durationMs,
      ip: req.ip,
      userAgent: req.headers["user-agent"] ?? "unknown",
    };

    if (statusCode >= 500) {
      logger.error("HTTP Request Error", context);
    } else if (statusCode >= 400) {
      logger.warn("HTTP Request Client Warning", context);
    } else {
      logger.info("HTTP Request Completed", context);
    }
  });

  next();
}
