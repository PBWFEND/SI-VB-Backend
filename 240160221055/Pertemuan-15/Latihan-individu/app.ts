import express, { type Request, type Response, type NextFunction } from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import bukuRoutes from "./src/routes/buku.routes.js";
import penggunaRoutes from "./src/routes/pengguna.routes.js";
import pinjamanRoutes from "./src/routes/pinjaman.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import stafRoutes from "./src/routes/staf.routes.js";

import { env } from "./src/config/env.js";
import prisma from "./client.js";
import { loadOpenApiDocument } from "./src/utils/openapi-validator.js";
import { requestTracker } from "./src/middleware/request-tracker.middleware.js";
import { isShuttingDown } from "./src/utils/shutdown.js";
import {
  notFoundHandler,
  errorHandler,
} from "./src/middleware/error.middleware.js";

const app = express();

// ============================================================
// 1. SECURITY HEADERS — Helmet
// ============================================================
app.use(helmet());

// ============================================================
// 2. REQUEST TRACKER — X-Request-Id & Durasi (Structured Log)
// ============================================================
app.use(requestTracker);

// ============================================================
// 3. CORS SELEKTIF
// ============================================================
const allowedOrigins = new Set(env.CORS_ORIGIN);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin = typeof origin === "string" && allowedOrigins.has(origin);

  if (isAllowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Request-Id");
  }

  // Preflight request
  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin) {
      res.status(403).json({
        status: "error",
        code: "FORBIDDEN",
        message: "Origin tidak diizinkan",
        requestId: req.id,
      });
      return;
    }
    res.sendStatus(204);
    return;
  }

  next();
});

// ============================================================
// 4. BODY PARSER dengan batas ukuran payload 10KB
// ============================================================
const BODY_LIMIT = "10kb";
app.use(express.json({ limit: BODY_LIMIT }));
app.use(express.urlencoded({ extended: false, limit: BODY_LIMIT }));

// ============================================================
// 5. GLOBAL RATE LIMITER
// ============================================================
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",

  handler: (req, res) => {
    res.status(429).json({
      status: "error",
      code: "TOO_MANY_REQUESTS",
      message: "Terlalu banyak permintaan dari IP ini. Coba lagi dalam 15 menit.",
      requestId: req.id,
    });
  },
});

app.use(globalLimiter);

// ============================================================
// 6. HEALTH CHECK & DOKUMENTASI OPENAPI
// ============================================================
const openApiDoc = loadOpenApiDocument();

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server berjalan dengan baik",
    requestId: req.id,
  });
});

app.get("/ready", async (req, res) => {
  if (isShuttingDown()) {
    res.status(503).json({
      status: "NOT_READY",
      message: "Server sedang dalam proses shutdown",
      database: "disconnected",
      requestId: req.id,
    });
    return;
  }

  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    res.status(200).json({
      status: "READY",
      message: "Server siap menerima trafik",
      database: "connected",
      requestId: req.id,
    });
  } catch {
    res.status(503).json({
      status: "NOT_READY",
      message: "Koneksi database belum siap",
      database: "error",
      requestId: req.id,
    });
  }
});

app.get("/openapi.json", (_req: Request, res: Response) => {
  res.status(200).json(openApiDoc);
});

app.use(
  "/docs",
  (_req: Request, res: Response, next: NextFunction) => {
    res.removeHeader("Content-Security-Policy");
    next();
  },
  swaggerUi.serve,
  swaggerUi.setup(openApiDoc, {
    customSiteTitle: "API Perpustakaan - Latihan Individu (Swagger UI)",
  })
);

// ============================================================
// 7. ROUTES
// ============================================================
app.use("/auth", authRoutes);
app.use("/api/buku", bukuRoutes);
app.use("/buku", bukuRoutes);
app.use("/pengguna", penggunaRoutes);
app.use("/pinjaman", pinjamanRoutes);
app.use("/staf", stafRoutes);

// ============================================================
// 8. ERROR HANDLING TERPUSAT
// ============================================================
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
