import { Router } from "express";
import {
  handlerRegistrasi,
  handlerLogin,
} from "../controller/auth.controller.ts";

const authRoutes = Router();

// Endpoint registrasi
authRoutes.post("/register", handlerRegistrasi);

// Endpoint login
authRoutes.post("/login", handlerLogin);

export { authRoutes };
