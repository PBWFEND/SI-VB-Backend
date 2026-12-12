
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bukuRoutes from "./src/routes/buku.routes.js";
import penggunaRoutes from "./src/routes/pengguna.routes.js";
import pinjamanRoutes from "./src/routes/pinjaman.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import stafRoutes from "./src/routes/staf.routes.js";

import {
  notFoundHandler,
  errorHandler,
} from "./src/middleware/error.middleware.js";

const app = express();

// ============================================================
// 1. SECURITY HEADERS — helmet dipasang PERTAMA sebelum route
//    Menyetel header: X-Content-Type-Options, X-Frame-Options,
//    Strict-Transport-Security, X-XSS-Protection, dll.
// ============================================================
app.use(helmet());

// ============================================================
// 2. CORS SELEKTIF — hanya origin terdaftar yang diizinkan.
//    Origin diambil dari ALLOWED_ORIGINS di environment.
//    Jika origin tidak terdaftar → header CORS tidak dikirim
//    sehingga browser akan memblokir permintaan.
// ============================================================
const rawOrigins = process.env.ALLOWED_ORIGINS ?? "http://localhost:5173";
const allowedOrigins = new Set(
  rawOrigins.split(",").map((o) => o.trim()).filter(Boolean)
);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin =
    typeof origin === "string" && allowedOrigins.has(origin);

  if (isAllowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PATCH, DELETE, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
  }

  // Preflight request
  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin) {
      res.status(403).json({ message: "Origin tidak diizinkan" });
      return;
    }
    res.sendStatus(204);
    return;
  }

  next();
});

// ============================================================
// 3. BODY PARSER dengan batas ukuran payload.
//    Payload melebihi batas → 413 Payload Too Large.
//    express.json juga menolak JSON tidak valid → 400.
// ============================================================
const BODY_LIMIT = "10kb";
app.use(express.json({ limit: BODY_LIMIT }));
app.use(express.urlencoded({ extended: false, limit: BODY_LIMIT }));

// ============================================================
// 4. GLOBAL RATE LIMITER — perlindungan dasar untuk semua route.
//    100 request per 15 menit per IP.
//    Route-level limiter yang lebih ketat diterapkan di router
//    masing-masing (terutama /auth).
// ============================================================
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak permintaan dari IP ini. Coba lagi dalam 15 menit.",
  },
});

app.use(globalLimiter);

// ============================================================
// 5. HEALTH CHECK — tidak perlu autentikasi
// ============================================================
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server berjalan dengan baik",
  });
});

// ============================================================
// 6. ROUTES
// ============================================================

// Authentication
app.use("/auth", authRoutes);

// Resource routes
app.use("/api/buku", bukuRoutes);
app.use("/buku", bukuRoutes);
app.use("/pengguna", penggunaRoutes);
app.use("/pinjaman", pinjamanRoutes);

// Staff routes
app.use("/staf", stafRoutes);

// ============================================================
// 7. ERROR HANDLING — harus di paling bawah.
//    - notFoundHandler: 404 untuk route yang tidak ada
//    - errorHandler: tangkap semua error yang di-next(err),
//      termasuk JSON tidak valid (SyntaxError), payload terlalu
//      besar, dan error internal. Tidak membocorkan detail di
//      production (NODE_ENV=production).
// ============================================================
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
