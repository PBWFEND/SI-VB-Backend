/**
 * Pertemuan 6 — latihan resource Pengguna dengan Prisma
 * Tujuan: menerapkan operasi create, update, dan delete pada model pengguna.
 * Jalankan: npx prisma migrate dev --name pengguna lalu node --experimental-strip-types latihan.ts
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

const sendSuccess = (response: Response, statusCode: number, message: string, data: unknown) => {
  return response.status(statusCode).json({ success: true, message, data });
};

const sendError = (response: Response, statusCode: number, message: string, details?: unknown) => {
  return response.status(statusCode).json({ success: false, message, ...(details && { details }) });
};

// ---------------------------------------------------------------------------
// Helper validasi
// ---------------------------------------------------------------------------
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const ROLE_VALID = ["ADMIN", "DOSEN", "MAHASISWA"]; // sesuaikan dengan enum di schema

// ---------------------------------------------------------------------------
// GET /pengguna — list semua pengguna
// ---------------------------------------------------------------------------
app.get("/pengguna", async (_request: Request, response: Response) => {
  const data = await prisma.pengguna.findMany({ orderBy: { nim: "asc" } });
  return sendSuccess(response, 200, "Data pengguna berhasil diambil", { total: data.length, data });
});

// ---------------------------------------------------------------------------
// TODO 1: GET /pengguna/:nim — detail, 404 jika tidak ditemukan
// ---------------------------------------------------------------------------
app.get("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = request.params.nim as string;

  const pengguna = await prisma.pengguna.findUnique({
    where: { nim },
  });

  if (!pengguna) {
    return sendError(response, 404, `Pengguna dengan nim ${nim} tidak ditemukan`);
  }

  return sendSuccess(response, 200, "Detail pengguna berhasil diambil", pengguna);
});

// ---------------------------------------------------------------------------
// TODO 2: POST /pengguna — create dengan validasi nim, nama, email, role
// ---------------------------------------------------------------------------
app.post("/pengguna", async (request: Request, response: Response) => {
  const { nim, nama, email, role } = request.body ?? {};
  const errors: string[] = [];

  if (!isNonEmptyString(nim)) {
    errors.push("nim wajib diisi (string non-kosong)");
  }
  if (!isNonEmptyString(nama)) {
    errors.push("nama wajib diisi (string non-kosong)");
  }
  if (!isNonEmptyString(email)) {
    errors.push("email wajib diisi (string non-kosong)");
  } else if (!isValidEmail(email)) {
    errors.push("format email tidak valid");
  }
  if (!isNonEmptyString(role)) {
    errors.push("role wajib diisi");
  } else if (!ROLE_VALID.includes(role)) {
    errors.push(`role harus salah satu dari: ${ROLE_VALID.join(", ")}`);
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Validasi gagal", errors);
  }

  // Cek duplikat nim/email agar tidak memicu Prisma error mentah
  const existing = await prisma.pengguna.findFirst({
    where: { OR: [{ nim }, { email }] },
  });
  if (existing) {
    const conflict = existing.nim === nim ? "nim" : "email";
    return sendError(response, 400, "Validasi gagal", [`${conflict} sudah terdaftar`]);
  }

  const penggunaBaru = await prisma.pengguna.create({
    data: {
      nim: nim.trim(),
      nama: nama.trim(),
      email: email.trim(),
      role,
    },
  });

  return sendSuccess(response, 201, "Pengguna berhasil ditambahkan", penggunaBaru);
});

// ---------------------------------------------------------------------------
// TODO 3: PATCH /pengguna/:nim — ubah nama, email, atau role (partial)
// ---------------------------------------------------------------------------
app.patch("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = request.params.nim as string;
  const { nama, email, role } = request.body ?? {};
  const errors: string[] = [];

  // Pastikan minimal ada satu field yang dikirim
  if (nama === undefined && email === undefined && role === undefined) {
    return sendError(response, 400, "Validasi gagal", [
      "minimal satu field (nama, email, atau role) harus diisi",
    ]);
  }

  if (nama !== undefined && !isNonEmptyString(nama)) {
    errors.push("nama harus string non-kosong");
  }
  if (email !== undefined) {
    if (!isNonEmptyString(email)) {
      errors.push("email harus string non-kosong");
    } else if (!isValidEmail(email)) {
      errors.push("format email tidak valid");
    }
  }
  if (role !== undefined) {
    if (!isNonEmptyString(role)) {
      errors.push("role harus string non-kosong");
    } else if (!ROLE_VALID.includes(role)) {
      errors.push(`role harus salah satu dari: ${ROLE_VALID.join(", ")}`);
    }
  }

  if (errors.length > 0) {
    return sendError(response, 400, "Validasi gagal", errors);
  }

  // Cek keberadaan resource
  const existing = await prisma.pengguna.findUnique({ where: { nim } });
  if (!existing) {
    return sendError(response, 404, `Pengguna dengan nim ${nim} tidak ditemukan`);
  }

  // Cek duplikat email bila diubah
  if (email !== undefined && email.trim() !== existing.email) {
    const emailDipakai = await prisma.pengguna.findUnique({
      where: { email: email.trim() },
    });
    if (emailDipakai) {
      return sendError(response, 400, "Validasi gagal", ["email sudah terdaftar"]);
    }
  }

  const dataPatch: { nama?: string; email?: string; role?: string } = {};
  if (nama !== undefined) dataPatch.nama = nama.trim();
  if (email !== undefined) dataPatch.email = email.trim();
  if (role !== undefined) dataPatch.role = role;

  const penggunaDiubah = await prisma.pengguna.update({
    where: { nim },
    data: dataPatch,
  });

  return sendSuccess(response, 200, "Pengguna berhasil diperbarui", penggunaDiubah);
});

// ---------------------------------------------------------------------------
// TODO 4: DELETE /pengguna/:nim — response 204 tanpa body
// ---------------------------------------------------------------------------
app.delete("/pengguna/:nim", async (request: Request, response: Response) => {
  const nim = request.params.nim as string;

  const existing = await prisma.pengguna.findUnique({ where: { nim } });
  if (!existing) {
    return sendError(response, 404, `Pengguna dengan nim ${nim} tidak ditemukan`);
  }

  await prisma.pengguna.delete({ where: { nim } });

  // 204 No Content — tanpa body
  return response.status(204).send();
});

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------
const port = Number(process.env.PORT_LATIHAN ?? 3009);

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(port, () => {
  console.log("Latihan Database API berjalan di http://localhost:3009");
});