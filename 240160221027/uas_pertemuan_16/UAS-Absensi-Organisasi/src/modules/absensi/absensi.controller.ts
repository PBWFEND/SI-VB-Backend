import type { Request, Response } from "express";
import * as service from "./absensi.service.js";
import { HttpError } from "../../utils/http-error.js";

const parseId = (value: string) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, "VALIDATION_ERROR", "ID harus berupa bilangan bulat positif");
  return id;
};

export const list = async (_req: Request, res: Response) => {
  const data = await service.getAllAbsensi();
  res.json({ success: true, data });
};

export const detail = async (req: Request, res: Response) => {
  const data = await service.getAbsensiById(parseId(req.params.id));
  res.json({ success: true, data });
};

export const create = async (req: Request, res: Response) => {
  const data = await service.createAbsensi(req.body, req.user?.id);
  res.status(201).json({ success: true, message: "Absensi berhasil ditambahkan", data });
};

export const update = async (req: Request, res: Response) => {
  const data = await service.updateAbsensi(parseId(req.params.id), req.body);
  res.json({ success: true, message: "Absensi berhasil diperbarui", data });
};

export const remove = async (req: Request, res: Response) => {
  await service.deleteAbsensi(parseId(req.params.id));
  res.json({ success: true, message: "Absensi berhasil dihapus" });
};
