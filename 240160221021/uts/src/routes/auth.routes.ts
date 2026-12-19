/**
 * Pertemuan 9 (UTS Laboratorium) - Route authentication.
 * Dipasang di app.ts dengan: app.use("/auth", authRoutes)
 */

import { Router } from "express";
import { handlerLogin, handlerRegister } from "../controller/auth.controller.ts";

const authRoutes = Router();

authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);

export { authRoutes };