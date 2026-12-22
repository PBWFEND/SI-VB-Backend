/**
 * UTS Mini Project (Laboratorium) - Lapisan route.
 * Hanya mengelompokkan endpoint resource peralatan. Tidak memvalidasi input dan tidak menyentuh Prisma.
 * Dipasang di app.ts dengan: app.use("/peralatan", peralatanRoutes)
 */

import { Router } from "express";
import {
  handlerDaftarPeralatan,
  handlerDetailPeralatan,
  handlerCreatePeralatan,
  handlerPatchPeralatan,
  handlerDeletePeralatan,
} from "../controller/peralatan.controller.ts";

import { autentikasiWajib, periksaRole } from "../middleware/auth.middleware.ts";

const peralatanRoutes = Router();

peralatanRoutes.use(autentikasiWajib);

peralatanRoutes.get("/", handlerDaftarPeralatan);
peralatanRoutes.get("/:id", handlerDetailPeralatan);
peralatanRoutes.post("/", periksaRole("staf"), handlerCreatePeralatan);
peralatanRoutes.patch("/:id", periksaRole("staf"), handlerPatchPeralatan);
peralatanRoutes.delete("/:id", periksaRole("staf"), handlerDeletePeralatan);

export { peralatanRoutes };