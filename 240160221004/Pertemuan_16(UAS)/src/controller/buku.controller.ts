import type { Request, Response, NextFunction } from "express";
import * as bukuService from "../service/buku.service";
import { AppError } from "../errors/AppError";

export async function getList(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    res.status(200).json({ success: true, data: await bukuService.findAllBuku(status) });
  } catch (err) { next(err); }
}

export async function getDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    const data = await bukuService.findBukuById(id);
    if (!data) throw new AppError("Buku tidak ditemukan", 404, "NOT_FOUND");
    res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const v = bukuService.validateCreateBuku(req.body);
    if (!v.ok) throw new AppError("Validasi gagal", 400, "VALIDATION_ERROR");
    res.status(201).json({ success: true, message: "Buku dibuat", data: await bukuService.createBuku(v.data) });
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    if (!(await bukuService.findBukuById(id))) throw new AppError("Buku tidak ditemukan", 404, "NOT_FOUND");
    const v = bukuService.validateUpdateBuku(req.body);
    if (!v.ok) throw new AppError("Validasi gagal", 400, "VALIDATION_ERROR");
    res.status(200).json({ success: true, message: "Buku diupdate", data: await bukuService.updateBuku(id, v.data) });
  } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    if (!(await bukuService.findBukuById(id))) throw new AppError("Buku tidak ditemukan", 404, "NOT_FOUND");
    await bukuService.deleteBuku(id);
    res.status(204).send();
  } catch (err) { next(err); }
}