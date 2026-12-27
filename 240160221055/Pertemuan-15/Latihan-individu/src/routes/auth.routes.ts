import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { register, login } from "../controllers/auth.controller.js";

const router = Router();

// Rate limiter khusus autentikasi.
// Maksimal 5 request dalam 15 menit per IP.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",

  handler: (req, res) => {
    res.status(429).json({
      status: "error",
      code: "TOO_MANY_REQUESTS",
      message:
        "Terlalu banyak percobaan autentikasi. Coba lagi dalam 15 menit.",
      requestId: req.id,
    });
  },
});

// POST /auth/register
router.post("/register", authLimiter, register);

// POST /auth/login
router.post("/login", authLimiter, login);

export default router;