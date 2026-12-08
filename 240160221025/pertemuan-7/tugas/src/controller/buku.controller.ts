import { Request, Response, NextFunction } from "express";
import { bukuService, BukuInput } from "../service/buku.service";

// ---- Helper validasi ----

function buatError(message: string, status: number) {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

function parseId(raw: string): number {
  // Gerbang typeof: pastikan string numerik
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
  if (typeof value !== "string") {
    throw buatError("Field 'judul' harus berupa string", 400);
  }
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > 200) {
    throw buatError("Field 'judul' harus 1-200 karakter", 400);
  }
  return trimmed;
}

function validasiPenulis(value: unknown): string {
  if (typeof value !== "string") {
    throw buatError("Field 'penulis' harus berupa string", 400);
  }
  const trimmed = value.trim();
  if (trimmed.length < 1 || trimmed.length > 100) {
    throw buatError("Field 'penulis' harus 1-100 karakter", 400);
  }
  return trimmed;
}

function validasiTahun(value: unknown): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "number") {
    throw buatError("Field 'tahun' harus berupa angka", 400);
  }
  if (!Number.isInteger(value)) {
    throw buatError("Field 'tahun' harus berupa angka bulat", 400);
  }
  const now = new Date().getFullYear();
  if (value < 1900 || value > now + 1) {
    throw buatError(`Field 'tahun' harus antara 1900 dan ${now + 1}`, 400);
  }
  return value;
}

// ---- Endpoint handlers ----

export const bukuController = {
  async getDaftar(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.query.q;
      if (q !== undefined && typeof q !== "string") {
        throw buatError("Query 'q' harus berupa string", 400);
      }
      const data = await bukuService.findAll(q);
      res.status(200).json({
        status: "success",
        total: data.length,
        query: q ?? null,
        data,
      });
    } catch (err) {
      next(err);
    }
  },

  async getDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const data = await bukuService.findById(id);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      res.status(200).json({ status: "success", data });
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const body = req.body ?? {};
      const payload: BukuInput = {
        judul: validasiJudul(body.judul),
        penulis: validasiPenulis(body.penulis),
        tahun: validasiTahun(body.tahun),
      };
      const data = await bukuService.create(payload);
      res.status(201).json({ status: "success", data });
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const body = req.body ?? {};

      // minimal satu field harus ada
      if (
        body.judul === undefined &&
        body.penulis === undefined &&
        body.tahun === undefined
      ) {
        throw buatError(
          "Minimal kirim salah satu: 'judul', 'penulis', atau 'tahun'",
          400
        );
      }

      const payload: Partial<BukuInput> = {};
      if (body.judul !== undefined) payload.judul = validasiJudul(body.judul);
      if (body.penulis !== undefined)
        payload.penulis = validasiPenulis(body.penulis);
      if (body.tahun !== undefined) payload.tahun = validasiTahun(body.tahun);

      const data = await bukuService.update(id, payload);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      res.status(200).json({ status: "success", data });
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseId(req.params.id);
      const data = await bukuService.remove(id);
      if (!data) throw buatError("Buku tidak ditemukan", 404);
      // 204 No Content — tanpa body
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};