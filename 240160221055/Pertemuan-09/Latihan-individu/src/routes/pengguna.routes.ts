import { Router } from "express";
import {
  getPengguna,
  createPenggunaController,
  loginPenggunaController,
} from "../controllers/pengguna.controller.js";

const router = Router();

router.get("/", getPengguna);
router.post("/", createPenggunaController);
router.post("/login", loginPenggunaController);

export default router;
