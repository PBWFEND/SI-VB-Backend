import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { logger } from "../logger/logger";

export interface RequestWithContext extends Request {
  requestId?: string;
}

export const attachRequestId: RequestHandler = (req, res, next) => {
  const incoming = req.header("X-Request-Id")?.trim();
  const id = incoming && incoming.length > 0 ? incoming : randomUUID();

  (req as RequestWithContext).requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

export const logAccess: RequestHandler = (req, res, next) => {
  const start = performance.now();

  res.on("finish", () => {
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    logger.info("request selesai", {
      requestId: (req as RequestWithContext).requestId ?? "-",
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs,
    });
  });

  next();
};

export const requestContextMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  attachRequestId(req, res, () => {
    logAccess(req, res, next);
  });
};
