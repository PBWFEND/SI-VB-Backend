
import type { Request, Response, NextFunction } from "express";
import prisma from "../../client.js";
import {
  getAllPinjaman,
  getPinjamanById,
  createPinjaman,
  returnPinjaman,
} from "../services/pinjaman.service.js";
import {
  isPositiveInteger,
} from "../middleware/validate.middleware.js";

// ============================================================
// GET /pinjaman — khusus staf
// Query params:
//   - status (optional): "aktif" | "selesai"
// ============================================================
export const getPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const status = req.query.status;

    // ── Validasi query param status ──────────────────────────
    if (
      status !== undefined &&
      (typeof status !== "string" || !["aktif", "selesai"].includes(status))
    ) {
      res.status(400).json({
        message: "Parameter status harus berupa 'aktif' atau 'selesai'",
      });
      return;
    }

    const pinjaman = await getAllPinjaman(
      typeof status === "string" ? status : undefined
    );

    res.status(200).json({
      message: "Data pinjaman berhasil diambil",
      data: pinjaman,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /pinjaman — pengguna dan staf
// Body:
//   - bukuId: integer positif (wajib)
// Identitas pengguna diambil dari token JWT (res.locals.user)
// ============================================================
export const createPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { bukuId } = req.body;
    const penggunaId = res.locals.user?.id;

    // ── Validasi bukuId ──────────────────────────────────────
    if (!isPositiveInteger(bukuId)) {
      res.status(400).json({ message: "bukuId harus berupa angka positif" });
      return;
    }

    // ── Validasi identitas dari token ────────────────────────
    if (!isPositiveInteger(penggunaId)) {
      res.status(401).json({ message: "Identitas pengguna tidak valid" });
      return;
    }

    // ── Pastikan buku ada ────────────────────────────────────
    // Query Prisma terparameterisasi — tidak ada raw SQL
    const buku = await prisma.buku.findUnique({
      where: { id: bukuId },
      select: { id: true, stok: true },
    });

    if (!buku) {
      res.status(404).json({ message: "Buku tidak ditemukan" });
      return;
    }

    // ── Pastikan pengguna ada ────────────────────────────────
    const pengguna = await prisma.pengguna.findUnique({
      where: { id: penggunaId },
      select: { id: true },
    });

    if (!pengguna) {
      res.status(404).json({ message: "Pengguna tidak ditemukan" });
      return;
    }

    if (buku.stok <= 0) {
      res.status(400).json({ message: "Stok buku tidak tersedia" });
      return;
    }

    const pinjaman = await createPinjaman(bukuId, penggunaId);

    res.status(201).json({
      message: "Peminjaman berhasil dibuat",
      data: pinjaman,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "STOK_BUKU_TIDAK_TERSEDIA"
    ) {
      res.status(400).json({ message: "Stok buku tidak tersedia" });
      return;
    }
    next(error);
  }
};

// ============================================================
// PATCH /pinjaman/:id/kembali — khusus staf
// Params:
//   - id: integer positif
// ============================================================
export const returnPinjamanController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);

    if (!isPositiveInteger(id)) {
      res.status(400).json({ message: "ID harus berupa angka positif" });
      return;
    }

    const pinjaman = await getPinjamanById(id);

    if (!pinjaman) {
      res.status(404).json({ message: "Pinjaman tidak ditemukan" });
      return;
    }

    if (pinjaman.tanggalKembali !== null) {
      res.status(400).json({ message: "Buku sudah dikembalikan" });
      return;
    }

    const hasil = await returnPinjaman(id);

    res.status(200).json({
      message: "Buku berhasil dikembalikan",
      data: hasil,
    });
  } catch (error) {
    next(error);
  }
};
