import { Request, Response, NextFunction } from "express";
import { bukuService, BukuInput } from "../service/buku.service";

// --- Helper Error ---
function buatError(message: string, status: number) {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

// --- Helper Validasi ---
function parseId(raw: string): number {
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) {
    throw buatError("Parameter 'id' harus berupa angka bulat positif", 400);
  }
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw buatError("Parameter 'id' harus berupa angka bulat positif", 400);
  }
  return id;
}

function validasiJudul(value: unknown): string {
  if (typeof value !== "string") throw buatError("Field 'judul' wajib berupa string", 400);
  const trimmed = value.trim();
  if (trimmed.length < 1) throw buatError("Field 'judul' tidak boleh kosong", 400);
  return trimmed;
}

function validasiPenulis(value: unknown): string {
  if (typeof value !== "string") throw buatError("Field 'penulis' wajib berupa string", 400);
  const trimmed = value.trim();
  if (trimmed.length < 1) throw buatError("Field 'penulis' tidak boleh kosong", 400);
  return trimmed;
}

function validasiTahun(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw buatError("Field 'tahun' wajib berupa angka bulat", 400);
  }
  // Sesuai ketentuan domain: rentang 1000 - 2100
  if (value < 1000 || value > 2100) {
    throw buatError("Field 'tahun' harus berada di antara 1000 dan 2100", 400);
  }
  return value;
}

function validasiStok(value: unknown): number {
  if (value === undefined) return 0;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw buatError("Field 'stok' wajib berupa angka bulat", 400);
  }
  if (value < 0) throw buatError("Field 'stok' minimal bernilai 0", 400);
  return value;
}

// --- Handlers ---
export const bukuController = {
  async getDaftar(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.query.q;
      if (q !== undefined && typeof q !== "string") {
        throw buatError("Query 'q' harus berupa string", 400);
      }
      const data = await bukuService.findAll(q);
      res.status(200).json({ status: "success", total: data.length, data });
    } catch (error) {
      next(error);
    }
  },

  async getDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const data = await bukuService.findById(id);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      res.status(200).json({ status: "success", data });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body ?? {};
      const payload: BukuInput = {
        judul: validasiJudul(body.judul),
        penulis: validasiPenulis(body.penulis),
        tahun: validasiTahun(body.tahun),
        stok: validasiStok(body.stok),
      };
      const data = await bukuService.create(payload);
      res.status(201).json({ status: "success", data });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const body = req.body ?? {};
      
      if (Object.keys(body).length === 0) {
        throw buatError("Body tidak boleh kosong untuk update", 400);
      }

      const payload: Partial<BukuInput> = {};
      if (body.judul !== undefined) payload.judul = validasiJudul(body.judul);
      if (body.penulis !== undefined) payload.penulis = validasiPenulis(body.penulis);
      if (body.tahun !== undefined) payload.tahun = validasiTahun(body.tahun);
      if (body.stok !== undefined) payload.stok = validasiStok(body.stok);

      const data = await bukuService.update(id, payload);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      
      res.status(200).json({ status: "success", data });
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const data = await bukuService.remove(id);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      
      res.status(204).send(); // 204 No Content
    } catch (error) {
      next(error);
    }
  },
};