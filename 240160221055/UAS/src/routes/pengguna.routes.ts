
import { Router } from "express";
import {
  getPengguna,
  createPenggunaController,
} from "../controllers/pengguna.controller.js";
import {
  authenticateToken,
  authorizeRole,
} from "../middleware/auth.middleware.js";
import { createRateLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

// ============================================================
// RATE LIMITER — 30 request / 15 menit
// ============================================================
const penggunaLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit.",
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
