import { Router } from "express";
import {
  lihatProfil,
  lihatDaftarPengguna,
} from "../controller/protected.controller.ts";
import {
  verifikasiToken,
  izinkanRole,
} from "../middleware/auth.middleware.ts";

const router = Router();

// Semua endpoint di bawah ini wajib menggunakan token valid.
router.use(verifikasiToken);

// Bisa diakses semua pengguna yang sudah login.
router.get("/me", lihatProfil);

// Hanya pengguna dengan role dosen.
router.get("/pengguna", izinkanRole("dosen"), lihatDaftarPengguna);

export default router;
