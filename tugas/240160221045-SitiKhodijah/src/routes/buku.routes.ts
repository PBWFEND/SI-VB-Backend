import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as BukuController from "../controller/buku.controller.js";
import { createError } from "../errors/app-error.js";

const router = Router();

// Rate limit khusus penambahan buku
const createBukuLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(
      createError.rateLimited(
        "Terlalu banyak permintaan. Coba lagi dalam 1 menit."
      )
    );
  },
});

router.get("/", BukuController.getAllBuku);
router.get("/:id", BukuController.getBukuById);
router.post("/", createBukuLimiter, BukuController.createBuku);
router.patch("/:id", BukuController.updateBuku);
router.delete("/:id", BukuController.deleteBuku);

export default router;
