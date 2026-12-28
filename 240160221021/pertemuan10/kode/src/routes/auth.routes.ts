/**
 * Pertemuan 9 (UTS Laboratorium) - Route authentication.
 * Dipasang di app.ts dengan: app.use("/auth", authRoutes)
 */

import { Router } from "express";
import { autentikasiWajib } from "../middleware/auth.middleware.ts";
import { handlerLogin, handlerProfilSaya, handlerRegister } from "../controller/auth.controller.ts";

const authRoutes = Router();

authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);
authRoutes.get("/me", autentikasiWajib, handlerProfilSaya);

export { authRoutes };