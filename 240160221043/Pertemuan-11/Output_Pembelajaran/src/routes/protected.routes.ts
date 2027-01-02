import { Router } from "express";
import {
  getMe,
  getPengguna,
  getStaf,
} from "../controller/protected.controller.ts";
import { authenticate } from "../middleware/auth.middleware.ts";
import { authorizeRole } from "../middleware/role.middleware.ts";

const router = Router();

router.get("/me", authenticate, getMe);

router.get(
  "/pengguna",
  authenticate,
  authorizeRole("dosen"),
  getPengguna,
);

router.get(
  "/staf",
  authenticate,
  authorizeRole("staf"),
  getStaf,
);

export default router;