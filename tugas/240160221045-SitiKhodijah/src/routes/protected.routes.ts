import { Router } from "express";
import {
  handlerProfil,
  handlerDaftarPengguna,
  handlerStaf,
} from "../controller/protected.controller.js";
import {
  autentikasiWajib,
  periksaRole,
} from "../middleware/auth.middleware.js";

const router = Router();

// Semua endpoint di bawah wajib menggunakan token JWT
router.use(autentikasiWajib);

// Bisa diakses semua pengguna yang sudah login
router.get("/me", handlerProfil);

// Hanya role dosen
router.get("/pengguna", periksaRole("dosen"), handlerDaftarPengguna);

// Hanya role staf
router.get("/staf", periksaRole("staf"), handlerStaf);

export default router;
