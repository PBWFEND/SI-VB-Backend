import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { register, login } from "../controllers/auth.controller.js";

const router = Router();

// ============================================================
// RATE LIMITER KETAT untuk endpoint autentikasi.
// Mencegah brute-force pada login dan registrasi massal.
//   • 5 request per 15 menit per IP
//   • skipSuccessfulRequests: false (semua dihitung)
// ============================================================
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    message:
      "Terlalu banyak percobaan autentikasi. Coba lagi dalam 15 menit.",
  },
});

// POST /auth/register
router.post("/register", authLimiter, register);

// POST /auth/login
router.post("/login", authLimiter, login);

export default router;
