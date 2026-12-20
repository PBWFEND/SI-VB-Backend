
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

// Maksimal 3 percobaan POST dalam 15 menit per alamat IP.
const createBukuLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit.",
  },
});

// Melihat buku: pengguna dan staf
router.get(
  "/",
  authenticateToken,
  authorizeRole("pengguna", "staf"),
  getBuku
);

router.get(
  "/:id",
  authenticateToken,
  authorizeRole("pengguna", "staf"),
  getBukuByIdController
);

// Mengelola buku: khusus staf
router.post(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  createBukuLimiter,
  createBukuController
);

router.patch(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  updateBukuController
);

router.delete(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  deleteBukuController
);

export default router;