
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  getPinjamanController,
  createPinjamanController,
  returnPinjamanController,
} from "../controllers/pinjaman.controller.js";
import {
  authenticateToken,
  authorizeRole,
} from "../middleware/auth.middleware.js";

const router = Router();

// ============================================================
// RATE LIMITER — 30 request / 15 menit
// ============================================================
const pinjamanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit." },
});

// GET /pinjaman — khusus staf
router.get(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  pinjamanLimiter,
  getPinjamanController
);

// POST /pinjaman — pengguna dan staf
router.post(
  "/",
  authenticateToken,
  authorizeRole("pengguna", "staf"),
  pinjamanLimiter,
  createPinjamanController
);

// PATCH /pinjaman/:id/kembali — khusus staf
router.patch(
  "/:id/kembali",
  authenticateToken,
  authorizeRole("staf"),
  pinjamanLimiter,
  returnPinjamanController
);

export default router;
