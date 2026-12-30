import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  handlerRegister,
  handlerLogin,
} from "../controller/auth.controller.js";

const authRoutes = Router();

// Pembatasan percobaan login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit.",
  },
});

// Pembatasan registrasi
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan registrasi. Coba lagi dalam 15 menit.",
  },
});

authRoutes.post("/register", registerLimiter, handlerRegister);
authRoutes.post("/login", loginLimiter, handlerLogin);

export default authRoutes;
