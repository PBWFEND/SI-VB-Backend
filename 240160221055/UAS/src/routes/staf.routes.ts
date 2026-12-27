import { Router } from "express";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware.js";
import { getPinjamanController } from "../controllers/pinjaman.controller.js";
import { createRateLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

const stafLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit.",
});

// GET /staf/pinjaman — alias endpoint khusus staf
router.get(
  "/pinjaman",
  authenticateToken,
  authorizeRole("staf"),
  stafLimiter,
  getPinjamanController
);

export default router;
