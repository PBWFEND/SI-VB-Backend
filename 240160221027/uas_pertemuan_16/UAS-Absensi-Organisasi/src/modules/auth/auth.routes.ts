import { Router } from "express";
import { registerController, loginController } from "./auth.controller.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { registerSchema, loginSchema } from "./auth.schema.js";

const router = Router();

router.post("/register", (req, _res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return next(parsed.error);
  req.body = parsed.data;
  next();
}, asyncHandler(registerController));

router.post("/login", (req, _res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return next(parsed.error);
  req.body = parsed.data;
  next();
}, asyncHandler(loginController));

export default router;
