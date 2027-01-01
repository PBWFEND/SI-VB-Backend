import { Router } from "express";
import {rateLimit} from "express-rate-limit";
import * as bukuController from "../controller/buku.controller";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware";

const router = Router();

// Batas laju khusus POST /api/buku (lebih ketat dari rate limiter umum)
const pembatasCreateBuku = rateLimit({
  windowMs: 15_000,
  limit: 3, // maksimal 3 request POST per 15 detik
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan tambah buku, coba lagi nanti",
  },
});

router.get(
  "/",
  authenticateToken,
  authorizeRole("mahasiswa", "dosen", "staf"),
  bukuController.getAllBuku
);

router.get(
  "/:id",
  authenticateToken,
  authorizeRole("mahasiswa", "dosen", "staf"),
  bukuController.getBukuById
);

router.post(
  "/",
  authenticateToken,
  authorizeRole("staf"),
  pembatasCreateBuku,
  bukuController.createBuku
);

router.put(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  bukuController.updateBuku
);

router.delete(
  "/:id",
  authenticateToken,
  authorizeRole("staf"),
  bukuController.deleteBuku
);

export default router;