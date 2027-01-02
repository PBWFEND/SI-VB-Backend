import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  handlerRegister,
  handlerLogin,
} from "../controller/auth.controller.js";
import { createError } from "../errors/app-error.js";

const authRoutes = Router();

// Pembatasan percobaan login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      createError.rateLimited(
        "Terlalu banyak percobaan login. Coba lagi dalam 15 menit."
      )
    );
  },
});

// Pembatasan registrasi
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      createError.rateLimited(
        "Terlalu banyak percobaan registrasi. Coba lagi dalam 15 menit."
      )
    );
  },
});

authRoutes.post("/register", registerLimiter, handlerRegister);
authRoutes.post("/login", loginLimiter, handlerLogin);

export default authRoutes;
