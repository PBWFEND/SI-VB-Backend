import express, { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";

import bukuRoutes from "./src/routes/buku.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import protectedRoutes from "./src/routes/protected.routes.js";

const app = express();

// Security headers
app.use(helmet());

// CORS: hanya origin yang terdaftar
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Batas ukuran request body
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API Perpustakaan berjalan",
  });
});

// Routes Buku
app.use("/api/buku", bukuRoutes);

// Routes Autentikasi
app.use("/auth", authRoutes);

// Routes yang membutuhkan JWT
app.use("/protected", protectedRoutes);

// Route tidak ditemukan
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan",
  });
});

// Error handler
app.use(
  (err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);

    if (err.type === "entity.too.large") {
      res.status(413).json({
        success: false,
        message: "Ukuran request terlalu besar",
      });
      return;
    }

    if (err.type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        message: "Format JSON tidak valid",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
);

export default app;
