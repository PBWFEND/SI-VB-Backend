import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware.js";
import { getPinjamanController } from "../controllers/pinjaman.controller.js";

const router = Router();

const stafLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: { message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit." },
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
