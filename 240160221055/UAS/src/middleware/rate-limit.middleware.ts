import type { Request, Response } from "express";
import { rateLimit } from "express-rate-limit";

interface RateLimiterOptions {
  windowMs: number;
  limit: number;
  message: string;
}

/**
 * Factory rate limiter terstandar agar seluruh respons HTTP 429
 * mematuhi kontrak ResponsError OpenAPI (termasuk requestId).
 */
export function createRateLimiter({
  windowMs,
  limit,
  message,
}: RateLimiterOptions) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    handler: (req: Request, res: Response) => {
      const requestId =
        req.id || (req.headers["x-request-id"] as string) || "unknown";
      res.status(429).json({
        status: "error",
        code: "TOO_MANY_REQUESTS",
        message,
        details: {
          windowMs,
          limit,
        },
        requestId,
      });
    },
  });
}
