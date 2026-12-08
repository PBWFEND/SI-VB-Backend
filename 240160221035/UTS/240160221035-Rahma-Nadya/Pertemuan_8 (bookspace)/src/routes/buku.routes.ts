import { Router } from "express";
import * as bukuController from "../controller/buku.controller";
import { authenticateToken, authorizeRole } from "../middleware/auth.middleware";

const router = Router();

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