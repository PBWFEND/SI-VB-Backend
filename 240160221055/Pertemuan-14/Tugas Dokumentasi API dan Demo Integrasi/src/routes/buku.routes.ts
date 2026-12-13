
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  getBuku,
  getBukuByIdController,
  createBukuController,
  updateBukuController,
  deleteBukuController,
} from "../controllers/buku.controller.js";
import {
  authenticateToken,
  authorizeRole,
} from "../middleware/auth.middleware.js";

const router = Router();

// ============================================================
// RATE LIMITER BUKU
//
// • Read limiter  : 60 request / 15 menit — operasi baca
// • Write limiter : 20 request / 15 menit — POST, PATCH, DELETE
// ============================================================
const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Terlalu banyak permintaan baca. Coba lagi nanti." },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Terlalu banyak permintaan tulis. Coba lagi nanti." },
});

// ── Melihat buku: pengguna dan staf ──────────────────────────
router.get(
  "/",
  authenticateToken,
  authorizeRole("pengguna", "staf"),
  readLimiter,
  getBuku
);

router.get(
  "/:id",
  authenticateToken,
  authorizeRole("pengguna", "staf"),
  readLimiter,
  getBukuByIdController
);

// ── Mengelola buku: khusus staf ──────────────────────────────
router.post(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  writeLimiter,
  createBukuController
);

router.patch(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  writeLimiter,
  updateBukuController
);

router.delete(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  writeLimiter,
  deleteBukuController
);

export default router;
