import "./test-env.js";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import app from "../../app.js";
import prisma from "../../client.js";
import { hashPassword } from "../../src/services/auth.service.js";
import { env } from "../../src/config/env.js";

export interface SeedContext {
  staffId: number;
  userId: number;
  staffToken: string;
  userToken: string;
  bukuTersediaId: number;
  bukuHabisId: number;
}

export async function ensureTestSchema(): Promise<void> {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Buku" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "judul" TEXT NOT NULL,
      "penulis" TEXT NOT NULL,
      "tahun" INTEGER NOT NULL,
      "stok" INTEGER NOT NULL DEFAULT 0,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Pengguna" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "nama" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "passwordHash" TEXT,
      "role" TEXT NOT NULL DEFAULT 'pengguna',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Pinjaman" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "bukuId" INTEGER NOT NULL,
      "penggunaId" INTEGER NOT NULL,
      "tanggalPinjam" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "tanggalKembali" DATETIME,
      CONSTRAINT "Pinjaman_bukuId_fkey" FOREIGN KEY ("bukuId") REFERENCES "Buku" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT "Pinjaman_penggunaId_fkey" FOREIGN KEY ("penggunaId") REFERENCES "Pengguna" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
    );
  `);
  await prisma.$executeRawUnsafe(`
    CREATE UNIQUE INDEX IF NOT EXISTS "Pengguna_email_key" ON "Pengguna"("email");
  `);
}

export async function resetAndSeed(): Promise<SeedContext> {
  const dbUrl = process.env.DATABASE_URL ?? "";
  if (!dbUrl || dbUrl.toLowerCase().includes("dev.db")) {
    throw new Error(
      `Pengamanan test: resetAndSeed menolak menghapus database non-test ('${dbUrl}')`
    );
  }

  await prisma.pinjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.pengguna.deleteMany();
  await prisma.$executeRawUnsafe(
    `DELETE FROM sqlite_sequence WHERE name IN ('Pinjaman', 'Buku', 'Pengguna');`
  );

  const staffHash = await hashPassword("StaffPassword123!");
  const userHash = await hashPassword("UserPassword123!");

  const staff = await prisma.pengguna.create({
    data: {
      nama: "Petugas Perpustakaan",
      email: "staf@test.com",
      passwordHash: staffHash,
      role: "staf",
    },
  });

  const user = await prisma.pengguna.create({
    data: {
      nama: "Anggota Perpustakaan",
      email: "user@test.com",
      passwordHash: userHash,
      role: "pengguna",
    },
  });

  const bukuTersedia = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 5,
    },
  });

  const bukuHabis = await prisma.buku.create({
    data: {
      judul: "Bumi Manusia",
      penulis: "Pramoedya Ananta Toer",
      tahun: 1980,
      stok: 0,
    },
  });

  const staffToken = jwt.sign(
    { sub: staff.id, role: staff.role },
    env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const userToken = jwt.sign(
    { sub: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return {
    staffId: staff.id,
    userId: user.id,
    staffToken,
    userToken,
    bukuTersediaId: bukuTersedia.id,
    bukuHabisId: bukuHabis.id,
  };
}

export async function startTestServer(): Promise<{ server: Server; baseUrl: string }> {
  await ensureTestSchema();
  const server: Server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const addr = server.address() as AddressInfo;
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
}

export async function stopTestServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  await prisma.$disconnect();
}

export async function apiRequest(
  baseUrl: string,
  method: string,
  path: string,
  options: {
    token?: string;
    body?: unknown;
    rawBody?: string;
    headers?: Record<string, string>;
  } = {}
) {
  const headers: Record<string, string> = { ...options.headers };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let bodyStr: string | undefined;
  if (options.rawBody !== undefined) {
    bodyStr = options.rawBody;
    headers["Content-Type"] ||= "application/json";
  } else if (options.body !== undefined) {
    bodyStr = JSON.stringify(options.body);
    headers["Content-Type"] ||= "application/json";
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(bodyStr !== undefined ? { body: bodyStr } : {}),
  });

  const text = await res.text();
  let json: Record<string, unknown> | null = null;
  if (text.length > 0) {
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = null;
    }
  }

  return { res, text, json };
}

export function assertErrorContract(
  res: Response,
  json: Record<string, unknown> | null,
  expected: {
    status: number;
    code: string;
    requireDetails?: boolean;
    expectedRequestId?: string;
  }
): void {
  assert.equal(res.status, expected.status);
  assert.ok(json, "Response error harus berupa JSON");
  assert.equal(json.status, "error");
  assert.equal(json.code, expected.code);
  assert.equal(typeof json.message, "string");
  assert.ok((json.message as string).length > 0, "Pesan error tidak boleh kosong");

  const headerRequestId = res.headers.get("x-request-id");
  assert.equal(typeof headerRequestId, "string");
  assert.ok(headerRequestId && headerRequestId.length > 0, "Header X-Request-Id harus ada");
  assert.equal(json.requestId, headerRequestId);

  if (expected.expectedRequestId) {
    assert.equal(json.requestId, expected.expectedRequestId);
  }

  if (expected.requireDetails) {
    assert.notEqual(json.details, undefined, "Field details harus tersedia pada error kontrak");
    assert.equal(typeof json.details, "object");
  }
}
