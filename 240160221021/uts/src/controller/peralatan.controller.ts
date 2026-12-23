/**
 * UTS Mini Project (Laboratorium) - Lapisan controller.
 * Membaca request, memanggil validasi dan service, lalu membentuk response.
 * Kegagalan dilempar sebagai AppError dan ditulis oleh error handler terpusat.
 */

import type { Request, Response } from "express";
import { conflictError, notFoundError } from "../errors/app-error.ts";
import * as peralatanService from "../service/peralatan.service.ts";
import { bacaIdDariUrl, validasiDataPeralatan, validasiPerubahan } from "../validation/peralatan.validation.ts";

// Pertemuan 13: response sukses juga membawa requestId
const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data, requestId: response.locals.requestId });
};

// Prisma memberi kode P2002 bila nilai unik (kode) sudah dipakai peralatan lain
const isDuplikat = (error: unknown): boolean => {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
};

const cariAtau404 = async (id: number) => {
  const item = await peralatanService.ambilPeralatan(id);
  if (!item) throw notFoundError("Peralatan tidak ditemukan");
  return item;
};

export const handlerDaftarPeralatan = async (_request: Request, response: Response) => {
  const data = await peralatanService.ambilDaftarPeralatan(response.locals.filter);
  return sendSuccess(response, 200, "Daftar peralatan berhasil diambil", { total: data.length, data });
};

export const handlerDetailPeralatan = async (request: Request, response: Response) => {
  const item = await cariAtau404(bacaIdDariUrl(request.params.id));
  return sendSuccess(response, 200, "Detail peralatan berhasil diambil", item);
};

export const handlerCreatePeralatan = async (request: Request, response: Response) => {
  const data = validasiDataPeralatan(request.body);
  try {
    const baru = await peralatanService.buatPeralatan(data);
    return sendSuccess(response, 201, "Peralatan berhasil dibuat", baru);
  } catch (error) {
    if (isDuplikat(error)) throw conflictError("Kode peralatan sudah terdaftar");
    throw error;
  }
};

export const handlerPatchPeralatan = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  await cariAtau404(id);
  const data = validasiPerubahan(request.body);
  try {
    const diperbarui = await peralatanService.perbaruiPeralatan(id, data);
    return sendSuccess(response, 200, "Peralatan berhasil diperbarui", diperbarui);
  } catch (error) {
    if (isDuplikat(error)) throw conflictError("Kode peralatan sudah terdaftar");
    throw error;
  }
};

export const handlerDeletePeralatan = async (request: Request, response: Response) => {
  const id = bacaIdDariUrl(request.params.id);
  await cariAtau404(id);
  await peralatanService.hapusPeralatan(id);
  return response.status(204).send();
};
