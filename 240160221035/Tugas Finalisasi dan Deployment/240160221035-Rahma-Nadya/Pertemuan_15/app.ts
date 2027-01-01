import express from "express";
import crypto from "node:crypto";
import helmet from "helmet";
import cors from "cors";
import {rateLimit} from "express-rate-limit";
import bukuRoutes from "./src/routes/buku.routes";
import { docsRoutes } from "./src/routes/docs.routes";
import type { Request, Response, NextFunction } from "express";

interface RequestBerId extends Request {
  requestId?: string;
}

const app = express();

// 1. Security header dipasang paling awal
app.use(helmet());

// 2. X-Request-Id untuk korelasi log server
app.use((req: RequestBerId, res: Response, next: NextFunction) => {
  const id = crypto.randomUUID();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
});

// 3. CORS selektif berbasis environment
app.use(
  cors({
    origin: (origin, callback) => {
      const daftarIzin = (process.env.CORS_ORIGIN ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      // Request tanpa Origin (seperti curl / Postman) diizinkan lewat
      if (!origin) {
        callback(null, true);
        return;
      }
      callback(null, daftarIzin.includes(origin));
    },
  })
);

// 4. Rate limiting umum
const limiterUmum = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15_000),
  limit: Number(process.env.RATE_LIMIT_MAX ?? 20),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan, coba lagi nanti",
  },
});
app.use(limiterUmum);

// 5. Batas ukuran body JSON (maksimal 100 KB)
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req, res) => {
  res.json({ message: "API BookSpace berjalan!" });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/ready", (_req, res) => {
  const siap = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
  if (!siap) {
    res.status(503).json({ status: "not_ready", reason: "DATABASE_URL belum dikonfigurasi" });
    return;
  }
  res.json({ status: "ready" });
});

app.use(docsRoutes);
app.use("/api/buku", bukuRoutes);

// Handler 404
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

// Handler error terpusat tanpa membocorkan detail internal
app.use((
  err: unknown,
  req: RequestBerId,
  res: Response,
  _next: NextFunction
) => {
  const id = req.requestId ?? "-";

  // Tangani JSON rusak atau payload melebihi batas 100kb
  if (err && typeof err === "object" && "status" in err) {
    const status = Number((err as { status?: number }).status);
    if (status === 400 || status === 413) {
      res.status(status).json({
        success: false,
        message:
          status === 413
            ? "Ukuran payload melebihi batas yang diizinkan"
            : "Format JSON tidak valid",
      });
      return;
    }
  }

  const pesanError = err instanceof Error ? err.message : String(err);
  console.error(`[${id}] Kesalahan aplikasi:`, pesanError);

  res.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export default app;

