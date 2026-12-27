import type { Request, Response, NextFunction } from "express";
import * as pinjamanService from "../service/pinjaman.service";
import { AppError } from "../errors/AppError";

export async function getList(req: Request, res: Response, next: NextFunction) {
  try {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    res.status(200).json({ success: true, data: await pinjamanService.findAllPinjaman(status) });
  } catch (err) { next(err); }
}

export async function getDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    const data = await pinjamanService.findPinjamanById(id);
    if (!data) throw new AppError("Pinjaman tidak ditemukan", 404, "NOT_FOUND");
    res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const v = pinjamanService.validateCreatePinjaman(req.body);
    if (!v.ok) throw new AppError("Validasi gagal", 400, "VALIDATION_ERROR");
    const result: any = await pinjamanService.createPinjaman(v.data!.bukuId, v.data!.penggunaId);
    if (!result.ok) throw new AppError(result.message, result.code, result.code === 404 ? "NOT_FOUND" : "VALIDATION_ERROR");
    res.status(201).json({ success: true, message: "Pinjaman dibuat", data: result.data });
  } catch (err) { next(err); }
}

export async function kembalikan(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    const result: any = await pinjamanService.kembalikanPinjaman(id);
    if (!result.ok) throw new AppError(result.message, result.code, result.code === 404 ? "NOT_FOUND" : "VALIDATION_ERROR");
    res.status(200).json({ success: true, message: "Dikembalikan", data: result.data });
  } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) throw new AppError("id harus angka", 400, "VALIDATION_ERROR");
    if (!(await pinjamanService.findPinjamanById(id))) throw new AppError("Pinjaman tidak ditemukan", 404, "NOT_FOUND");
    await pinjamanService.deletePinjaman(id);
    res.status(204).send();
  } catch (err) { next(err); }
}