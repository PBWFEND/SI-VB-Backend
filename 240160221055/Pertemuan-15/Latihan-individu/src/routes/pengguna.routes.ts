
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  getPengguna,
  createPenggunaController,
} from "../controllers/pengguna.controller.js";
import {
  authenticateToken,
  authorizeRole,
} from "../middleware/auth.middleware.js";

const router = Router();

// ============================================================
// RATE LIMITER — 30 request / 15 menit
// ============================================================
const penggunaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit." },
});

// GET /pengguna — khusus staf
router.get(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  penggunaLimiter,
  getPengguna
);

// POST /pengguna — khusus staf (tambah pengguna manual)
router.post(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  penggunaLimiter,
  createPenggunaController
);

export default router;
