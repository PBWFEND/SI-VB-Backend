
import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors, { type CorsOptions } from "cors";
import { rateLimit } from "express-rate-limit";

// 1. Security headers menggunakan Helmet
export const helmetMiddleware = helmet();

// 2. Daftar origin yang diizinkan dari environment variable
const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Konfigurasi CORS
const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
};

export const corsMiddleware = cors(corsOptions);

// 3. Rate limiting untuk membatasi jumlah request
export const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15000),
  limit: Number(process.env.RATE_LIMIT_MAX ?? 20),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan. Silakan coba lagi nanti.",
  },
});

// 4. Rate limiting khusus untuk penambahan buku
export const createBukuLimiter = rateLimit({
  windowMs: 15 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan penambahan buku. Silakan coba lagi nanti.",
  },
});

// 5. Request ID untuk identitas setiap request
export const requestIdMiddleware = (
  _request: Request,
  response: Response,
  next: NextFunction,
) => {
  const requestId = randomUUID();

  response.setHeader("X-Request-Id", requestId);

  next();
};
