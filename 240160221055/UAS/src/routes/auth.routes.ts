import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";
import { createRateLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

// ============================================================
// RATE LIMITER KETAT untuk endpoint autentikasi.
// Mencegah brute-force pada login dan registrasi massal.
//   • 5 request per 15 menit per IP
//   • skipSuccessfulRequests: false (semua dihitung)
// ============================================================
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 menit
  limit: 5,
  message: "Terlalu banyak percobaan autentikasi. Coba lagi dalam 15 menit.",
});

// POST /auth/register
router.post("/register", authLimiter, register);

// POST /auth/login
router.post("/login", authLimiter, login);

export default router;
