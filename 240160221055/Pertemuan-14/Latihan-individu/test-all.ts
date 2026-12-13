import "./test-env.js";
import { describe, it, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import app from "./app.js";
import prisma from "./client.js";
import { hashPassword } from "./src/services/auth.service.js";
import { env } from "./src/config/env.js";

interface SeedState {
  staffId: number;
  userId: number;
  staffToken: string;
  userToken: string;
  bukuLaskarId: number;
  bukuKosongId: number;
}

let server: Server;
let baseUrl = "";
let state: SeedState;

async function ensureSchema() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Buku" (
      "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
      "judul" TEXT NOT NULL,
      "penulis" TEXT NOT NULL,
      "tahun" INTEGER NOT NULL,
      "stok" INTEGER NOT NULL DEFAULT 0,
      "penerbit" TEXT,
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

async function resetAndSeed(): Promise<SeedState> {
  await prisma.pinjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.pengguna.deleteMany();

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

  const bukuLaskar = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 5,
    },
  });

  const bukuKosong = await prisma.buku.create({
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
    bukuLaskarId: bukuLaskar.id,
    bukuKosongId: bukuKosong.id,
  };
}

async function request(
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

describe("API Perpustakaan - Latihan Individu", () => {
  before(async () => {
    await ensureSchema();
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  beforeEach(async () => {
    state = await resetAndSeed();
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prisma.$disconnect();
  });

  describe("GET /health", () => {
    it("mengembalikan status 200 OK dan X-Request-Id", async () => {
      const { res, json } = await request("GET", "/health");
      assert.equal(res.status, 200);
      assert.equal(json?.status, "OK");
      assert.ok(res.headers.get("x-request-id"));
    });
  });

  describe("Autentikasi (/auth/register & /auth/login)", () => {
    it("berhasil mendaftarkan pengguna baru dengan status 201", async () => {
      const { res, json } = await request("POST", "/auth/register", {
        body: {
          nama: "Pengguna Baru",
          email: "baru@test.com",
          password: "Password123!",
        },
      });
      assert.equal(res.status, 201);
      assert.equal(json?.status, "success");
      const data = json?.data as Record<string, unknown>;
      assert.equal(data.email, "baru@test.com");
    });

    it("menolak registrasi email duplikat dengan status 409 dan code CONFLICT", async () => {
      const { res, json } = await request("POST", "/auth/register", {
        body: {
          nama: "Duplikat",
          email: "staf@test.com",
          password: "Password123!",
        },
      });
      assert.equal(res.status, 409);
      assert.equal(json?.code, "CONFLICT");
      assert.ok(json?.requestId);
    });

    it("berhasil login dengan kredensial valid", async () => {
      const { res, json } = await request("POST", "/auth/login", {
        body: {
          email: "staf@test.com",
          password: "StaffPassword123!",
        },
      });
      assert.equal(res.status, 200);
      assert.equal(typeof json?.token, "string");
    });

    it("menolak login dengan password salah dengan status 401 dan code UNAUTHORIZED", async () => {
      const { res, json } = await request("POST", "/auth/login", {
        body: {
          email: "staf@test.com",
          password: "PasswordSalah!",
        },
      });
      assert.equal(res.status, 401);
      assert.equal(json?.code, "UNAUTHORIZED");
    });
  });

  describe("Endpoint Buku (/api/buku)", () => {
    it("mengembalikan daftar buku dengan status 200", async () => {
      const { res, json } = await request("GET", "/api/buku", {
        token: state.userToken,
      });
      assert.equal(res.status, 200);
      const data = json?.data as Array<Record<string, unknown>>;
      assert.equal(data.length, 2);
    });

    it("filter judul tidak membedakan huruf besar dan kecil (case-insensitive)", async () => {
      const lower = await request("GET", "/api/buku?judul=laskar", {
        token: state.userToken,
      });
      const upper = await request("GET", "/api/buku?judul=LASKAR", {
        token: state.userToken,
      });
      const mixed = await request("GET", "/api/buku?judul=LaSkAr%20PeLaNgI", {
        token: state.userToken,
      });

      for (const { res, json } of [lower, upper, mixed]) {
        assert.equal(res.status, 200);
        const data = json?.data as Array<Record<string, unknown>>;
        assert.equal(data.length, 1);
        assert.equal(data[0]?.judul, "Laskar Pelangi");
      }
    });

    it("mengembalikan 404 ketika detail buku tidak ditemukan", async () => {
      const { res, json } = await request("GET", "/api/buku/999999", {
        token: state.userToken,
      });
      assert.equal(res.status, 404);
      assert.equal(json?.code, "NOT_FOUND");
    });

    it("menerima pembuatan buku baru dengan stok 0 (aturan stok >= 0)", async () => {
      const { res, json } = await request("POST", "/api/buku", {
        token: state.staffToken,
        body: {
          judul: "Buku Stok Nol",
          penulis: "Penulis Handal",
          tahun: 2025,
          stok: 0,
        },
      });
      assert.equal(res.status, 201);
      const data = json?.data as Record<string, unknown>;
      assert.equal(data.stok, 0);
    });

    it("menolak judul sepanjang 101 karakter dengan status 400", async () => {
      const judul101 = "A".repeat(101);
      const { res, json } = await request("POST", "/api/buku", {
        token: state.staffToken,
        body: {
          judul: judul101,
          penulis: "Penulis Uji",
          tahun: 2025,
          stok: 3,
        },
      });
      assert.equal(res.status, 400);
      assert.equal(json?.code, "VALIDATION_ERROR");
    });

    it("menerima judul sepanjang tepat 100 karakter dengan status 201", async () => {
      const judul100 = "B".repeat(100);
      const { res, json } = await request("POST", "/api/buku", {
        token: state.staffToken,
        body: {
          judul: judul100,
          penulis: "Penulis Uji",
          tahun: 2025,
          stok: 2,
        },
      });
      assert.equal(res.status, 201);
      const data = json?.data as Record<string, unknown>;
      assert.equal(data.judul, judul100);
    });

    it("menolak pembuatan buku oleh role pengguna dengan status 403", async () => {
      const { res, json } = await request("POST", "/api/buku", {
        token: state.userToken,
        body: {
          judul: "Buku Tanpa Izin",
          penulis: "Penulis",
          tahun: 2025,
          stok: 1,
        },
      });
      assert.equal(res.status, 403);
      assert.equal(json?.code, "FORBIDDEN");
    });

    it("DELETE /api/buku/:id menghapus buku dan mengembalikan status 204", async () => {
      const del = await request("DELETE", `/api/buku/${state.bukuLaskarId}`, {
        token: state.staffToken,
      });
      assert.equal(del.res.status, 204);
      assert.equal(del.text, "");

      const afterGet = await request("GET", `/api/buku/${state.bukuLaskarId}`, {
        token: state.userToken,
      });
      assert.equal(afterGet.res.status, 404);
      assert.equal(afterGet.json?.code, "NOT_FOUND");
    });

    it("DELETE /api/buku/:id mengembalikan status 404 jika buku tidak ditemukan", async () => {
      const { res, json } = await request("DELETE", "/api/buku/999999", {
        token: state.staffToken,
      });
      assert.equal(res.status, 404);
      assert.equal(json?.code, "NOT_FOUND");
    });
  });

  describe("Endpoint Pinjaman (/pinjaman)", () => {
    it("berhasil meminjam buku yang tersedia dan mengembalikannya", async () => {
      const pinjam = await request("POST", "/pinjaman", {
        token: state.userToken,
        body: { bukuId: state.bukuLaskarId },
      });
      assert.equal(pinjam.res.status, 201);
      const pinjamanData = pinjam.json?.data as Record<string, unknown>;
      const pinjamanId = pinjamanData.id as number;

      const kembali = await request("PATCH", `/pinjaman/${pinjamanId}/kembali`, {
        token: state.staffToken,
      });
      assert.equal(kembali.res.status, 200);
    });

    it("menolak peminjaman buku dengan stok 0 menggunakan status 409 dan code CONFLICT", async () => {
      const { res, json } = await request("POST", "/pinjaman", {
        token: state.userToken,
        body: { bukuId: state.bukuKosongId },
      });
      assert.equal(res.status, 409);
      assert.equal(json?.code, "CONFLICT");
    });
  });
});
