/**
 * Pertemuan 9 (UTS Laboratorium) - Route authentication.
 * Dipasang di app.ts dengan: app.use("/auth", authRoutes)
 */

import { Router } from "express";
import { pembatasiAuth } from "../middleware/security.middleware.ts";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";
import { handlerLogin, handlerProfilSaya, handlerRegister } from "../controller/auth.controller.ts";

const authRoutes = Router();

authRoutes.post("/register", pembatasiAuth, handlerRegister);
authRoutes.post("/login", pembatasiAuth, handlerLogin);
authRoutes.get("/me", autentikasiWajib, handlerProfilSaya);

export { authRoutes };