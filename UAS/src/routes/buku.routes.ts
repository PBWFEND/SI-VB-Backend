
import { Router } from "express";
import {
  handlerDaftarBuku,
  handlerDetailBuku,
  handlerCreateBuku,
  handlerPatchBuku,
  handlerDeleteBuku,
} from "../controller/buku.controller.ts";
import { autentikasi } from "../middleware/auth.middleware.ts";
import { otorisasi } from "../middleware/role.middleware.ts";

const bukuRoutes = Router();

// Route publik untuk melihat buku
bukuRoutes
  .route("/")
  .get(handlerDaftarBuku);

// Route khusus admin untuk menambah buku
bukuRoutes
  .route("/")
  .post(autentikasi, otorisasi("admin"), handlerCreateBuku);

// Route publik untuk melihat detail buku
bukuRoutes
  .route("/:id")
  .get(handlerDetailBuku);

// Route khusus admin untuk mengubah dan menghapus buku
bukuRoutes
  .route("/:id")
  .patch(autentikasi, otorisasi("admin"), handlerPatchBuku)
  .delete(autentikasi, otorisasi("admin"), handlerDeleteBuku);

export { bukuRoutes };
