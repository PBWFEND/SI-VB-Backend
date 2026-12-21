import { Router } from "express";
import {
  getAllAbsensi,
  getAbsensiById,
  createAbsensi,
  updateAbsensi,
  deleteAbsensi
} from "../controller/absensi.controller.js";

const router = Router();

router.get("/", getAllAbsensi);
router.get("/:id", getAbsensiById);
router.post("/", createAbsensi);
router.patch("/:id", updateAbsensi);
router.delete("/:id", deleteAbsensi);

export default router;
