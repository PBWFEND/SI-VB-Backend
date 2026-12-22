import type { Request, Response } from "express";
import {
  findAll,
  findById,
  create,
  update,
  remove,
  type StatusAbsensi,
  type CreateAbsensiInput,
  type UpdateAbsensiInput
} from "../service/absensi.service.js";

const STATUS_VALID = ["HADIR", "IZIN", "SAKIT", "ALPA"] as const;

function isStatus(value: unknown): value is StatusAbsensi {
  return typeof value === "string" && STATUS_VALID.includes(value as StatusAbsensi);
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateCreate(body: unknown): { data?: CreateAbsensiInput; errors: string[] } {
  const data = body as Record<string, unknown>;
  const errors: string[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { errors: ["Body harus berupa object JSON"] };
  }

  if (typeof data.namaAnggota !== "string" || data.namaAnggota.trim() === "") {
    errors.push("namaAnggota wajib berupa teks dan tidak boleh kosong");
  }
  if (!isValidDate(data.tanggal)) {
    errors.push("tanggal wajib berformat YYYY-MM-DD dan merupakan tanggal yang valid");
  }
  if (!isStatus(data.status)) {
    errors.push("status wajib salah satu dari: HADIR, IZIN, SAKIT, ALPA");
  }
  if (data.keterangan !== undefined && data.keterangan !== null && typeof data.keterangan !== "string") {
    errors.push("keterangan harus berupa teks");
  }

  if (errors.length) return { errors };

  return {
    errors,
    data: {
      namaAnggota: (data.namaAnggota as string).trim(),
      tanggal: data.tanggal as string,
      status: data.status as StatusAbsensi,
      keterangan: data.keterangan === undefined ? null : data.keterangan as string | null
    }
  };
}

function validateUpdate(body: unknown): { data?: UpdateAbsensiInput; errors: string[] } {
  const input = body as Record<string, unknown>;
  const errors: string[] = [];

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { errors: ["Body harus berupa object JSON"] };
  }

  const allowed = ["namaAnggota", "tanggal", "status", "keterangan"];
  const keys = Object.keys(input);
  if (keys.length === 0) errors.push("Minimal satu field harus dikirim");
  for (const key of keys) {
    if (!allowed.includes(key)) errors.push(`Field '${key}' tidak dikenal`);
  }

  const data: UpdateAbsensiInput = {};

  if ("namaAnggota" in input) {
    if (typeof input.namaAnggota !== "string" || input.namaAnggota.trim() === "") {
      errors.push("namaAnggota harus berupa teks dan tidak boleh kosong");
    } else data.namaAnggota = input.namaAnggota.trim();
  }

  if ("tanggal" in input) {
    if (!isValidDate(input.tanggal)) errors.push("tanggal harus berformat YYYY-MM-DD dan valid");
    else data.tanggal = input.tanggal;
  }

  if ("status" in input) {
    if (!isStatus(input.status)) errors.push("status harus salah satu dari: HADIR, IZIN, SAKIT, ALPA");
    else data.status = input.status;
  }

  if ("keterangan" in input) {
    if (input.keterangan !== null && typeof input.keterangan !== "string") {
      errors.push("keterangan harus berupa teks atau null");
    } else data.keterangan = input.keterangan as string | null;
  }

  return errors.length ? { errors } : { data, errors };
}

export async function getAllAbsensi(req: Request, res: Response) {
  const statusQuery = req.query.status;

  if (statusQuery !== undefined && !isStatus(statusQuery)) {
    return res.status(400).json({
      success: false,
      message: "Filter status tidak valid",
      allowed: STATUS_VALID
    });
  }

  const data = await findAll(statusQuery as StatusAbsensi | undefined);
  return res.status(200).json({
    success: true,
    message: "Daftar absensi berhasil diambil",
    total: data.length,
    data
  });
}

export async function getAbsensiById(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID harus berupa bilangan bulat positif" });
  }

  const data = await findById(id);
  if (!data) {
    return res.status(404).json({ success: false, message: "Data absensi tidak ditemukan" });
  }

  return res.status(200).json({ success: true, data });
}

export async function createAbsensi(req: Request, res: Response) {
  const result = validateCreate(req.body);
  if (!result.data) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors: result.errors
    });
  }

  const data = await create(result.data);
  return res.status(201).json({
    success: true,
    message: "Data absensi berhasil ditambahkan",
    data
  });
}

export async function updateAbsensi(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID harus berupa bilangan bulat positif" });
  }

  const result = validateUpdate(req.body);
  if (!result.data) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors: result.errors
    });
  }

  const data = await update(id, result.data);
  if (!data) {
    return res.status(404).json({ success: false, message: "Data absensi tidak ditemukan" });
  }

  return res.status(200).json({
    success: true,
    message: "Data absensi berhasil diperbarui",
    data
  });
}

export async function deleteAbsensi(req: Request, res: Response) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ success: false, message: "ID harus berupa bilangan bulat positif" });
  }

  const deleted = await remove(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: "Data absensi tidak ditemukan" });
  }

  return res.status(204).send();
}
