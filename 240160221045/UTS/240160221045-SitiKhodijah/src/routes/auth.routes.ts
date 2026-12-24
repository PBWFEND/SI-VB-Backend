import { Router } from "express";
import {
  handlerRegister,
  handlerLogin,
} from "../controller/auth.controller.js";

const authRoutes = Router();

authRoutes.post("/register", handlerRegister);
authRoutes.post("/login", handlerLogin);

export default authRoutes;