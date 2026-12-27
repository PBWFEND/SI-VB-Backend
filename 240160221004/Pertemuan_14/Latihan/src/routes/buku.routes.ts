/**
 * Pertemuan 14 — Route resource buku.
 * Instruksi 6: endpoint DELETE sengaja tidak diimplementasikan.
 */
import { Router } from "express";
import {
  handlerBuatBuku,
  handlerDaftarBuku,
  handlerDetailBuku,
} from "../controller/buku.controller.ts";

const bukuRoutes = Router();

bukuRoutes.get("/", handlerDaftarBuku);
bukuRoutes.get("/:id", handlerDetailBuku);
bukuRoutes.post("/", handlerBuatBuku);
// Catatan: DELETE /api/buku/:id tidak diimplementasikan meskipun terdokumentasi.

export { bukuRoutes };