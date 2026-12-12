
import express from "express";
import helmet from "helmet";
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

// Security headers
app.use(helmet());

// CORS: hanya origin yang terdaftar yang mendapat izin akses dari browser.
const allowedOrigins = new Set([
  "http://localhost:5173",
]);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isAllowedOrigin = typeof origin === "string" && allowedOrigins.has(origin);

  if (isAllowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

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

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server berjalan dengan baik",
  });
});

// Authentication
app.use("/auth", authRoutes);

// Resource routes
// Prefix API baru sesuai instruksi tugas. Route lama tetap dipertahankan.
app.use("/api/buku", bukuRoutes);
app.use("/buku", bukuRoutes);
app.use("/pengguna", penggunaRoutes);
app.use("/pinjaman", pinjamanRoutes);

// Staff routes
app.use("/staf", stafRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;