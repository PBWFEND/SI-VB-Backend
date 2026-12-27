import "./tests/helpers/test-env.js";
import app from "./app.js";
import prisma from "./client.js";
import { env } from "./src/config/env.js";
import { hashPassword } from "./src/services/auth.service.js";
import { ensureTestSchema } from "./tests/helpers/test-utils.js";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";

interface TestResult {
  category: "SUKSES" | "KEGAGALAN";
  testName: string;
  method: string;
  endpoint: string;
  expectedStatus: number;
  actualStatus: number;
  expectedCode?: string;
  actualCode?: string;
  hasRequestId: boolean;
  passed: boolean;
  sampleLog?: string;
}

const testResults: TestResult[] = [];

async function runAllTugasTests() {
  console.log("============================================================");
  console.log("   PENGUJIAN KETAHANAN OPERASIONAL FINAL PROJECT UAS       ");
  console.log("============================================================\n");

  const PORT = 3015;
  const baseUrl = `http://localhost:${PORT}`;

  await ensureTestSchema();

  const server: Server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
  });

  try {
    // ── SETUP AKUN TEST ──────────────────────────────────────
    const staffPassword = "StaffPassword123!";
    const staffHash = await hashPassword(staffPassword);
    const staff = await prisma.pengguna.upsert({
      where: { email: "staf.operasional@test.com" },
      update: { role: "staf", passwordHash: staffHash },
      create: {
        nama: "Petugas Perpustakaan",
        email: "staf.operasional@test.com",
        passwordHash: staffHash,
        role: "staf",
      },
    });

    const userPassword = "UserPassword123!";
    const userHash = await hashPassword(userPassword);
    const user = await prisma.pengguna.upsert({
      where: { email: "user.operasional@test.com" },
      update: { role: "pengguna", passwordHash: userHash },
      create: {
        nama: "Mahasiswa Anggota",
        email: "user.operasional@test.com",
        passwordHash: userHash,
        role: "pengguna",
      },
    });

    const staffToken = jwt.sign(
      { sub: staff.id, role: staff.role },
      env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1h" }
    );

    const userToken = jwt.sign(
      { sub: user.id, role: user.role },
      env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1h" }
    );

    // Siapkan 1 buku contoh
    const bukuTest = await prisma.buku.create({
      data: {
        judul: "Rekayasa Perangkat Lunak Berkelanjutan",
        penulis: "Prof. Dr. Ir. Sutiawan, M.Kom.",
        tahun: 2026,
        stok: 5,
      },
    });

    // Helper fetch and record
    const executeTest = async (
      category: "SUKSES" | "KEGAGALAN",
      testName: string,
      method: string,
      endpoint: string,
      expectedStatus: number,
      expectedCode?: string,
      headers?: Record<string, string>,
      body?: unknown
    ) => {
      const fetchHeaders: Record<string, string> = { ...headers };
      let fetchBody: string | undefined;

      if (body !== undefined) {
        if (typeof body === "string") {
          fetchBody = body;
        } else {
          fetchBody = JSON.stringify(body);
          if (!fetchHeaders["Content-Type"]) {
            fetchHeaders["Content-Type"] = "application/json";
          }
        }
      }

 const res = await fetch(`${baseUrl}${endpoint}`, {
  method,
  headers: fetchHeaders,
  ...(fetchBody !== undefined ? { body: fetchBody } : {}),
});

      const resRequestId = res.headers.get("x-request-id");
      const hasRequestId = typeof resRequestId === "string" && resRequestId.length > 0;

      let resJson: Record<string, unknown> | null = null;
      try {
        resJson = (await res.json()) as Record<string, unknown>;
      } catch {
        resJson = null;
      }

      const actualCode = (resJson?.code as string) || undefined;
      const statusPassed = res.status === expectedStatus;
      const codePassed = expectedCode ? actualCode === expectedCode : true;
      const passed = statusPassed && codePassed && hasRequestId;

 const result: TestResult = {
  category: passed ? "SUKSES" : "KEGAGALAN",
  testName,
  method,
  endpoint,
  expectedStatus,
  actualStatus: res.status,
  ...(expectedCode !== undefined ? { expectedCode } : {}),
  ...(actualCode !== undefined ? { actualCode } : {}),
  hasRequestId,
  passed,
};

      testResults.push(result);
      const icon = passed ? "✅ PASS" : "❌ FAIL";
      console.log(`[${icon}] [${category}] ${testName} | HTTP: ${res.status} | Code: ${actualCode ?? "-"} | X-Request-Id: ${resRequestId ?? "none"}`);
      return { res, resJson };
    };

    // ── JALUR SUKSES ─────────────────────────────────────────
    console.log(">>> PENGUJIAN JALUR SUKSES (SUCCESS PATH) <<<");

    await executeTest("SUKSES", "Health Check", "GET", "/health", 200);

    const randomSuffix = Date.now().toString().slice(-4);
    await executeTest(
      "SUKSES",
      "Registrasi Pengguna Baru",
      "POST",
      "/auth/register",
      201,
      undefined,
      {},
      {
        nama: "User Baru " + randomSuffix,
        email: `user.${randomSuffix}@test.com`,
        password: "UserPassword123!",
      }
    );

    await executeTest(
      "SUKSES",
      "Login Akun Staf",
      "POST",
      "/auth/login",
      200,
      undefined,
      {},
      {
        email: "staf.operasional@test.com",
        password: "StaffPassword123!",
      }
    );

    await executeTest(
      "SUKSES",
      "Membaca Daftar Buku",
      "GET",
      "/api/buku",
      200,
      undefined,
      { Authorization: `Bearer ${userToken}` }
    );

    await executeTest(
      "SUKSES",
      "Membaca Detail Buku by ID",
      "GET",
      `/api/buku/${bukuTest.id}`,
      200,
      undefined,
      { Authorization: `Bearer ${userToken}` }
    );

    await executeTest(
      "SUKSES",
      "Menambah Buku Baru oleh Staf",
      "POST",
      "/api/buku",
      201,
      undefined,
      { Authorization: `Bearer ${staffToken}` },
      {
        judul: "Cloud Native Microservices " + randomSuffix,
        penulis: "Martin Fowler",
        tahun: 2025,
        stok: 10,
      }
    );

    await executeTest(
      "SUKSES",
      "Memperbarui Data Buku oleh Staf",
      "PATCH",
      `/api/buku/${bukuTest.id}`,
      200,
      undefined,
      { Authorization: `Bearer ${staffToken}` },
      {
        stok: 7,
      }
    );

    const pinjamRes = await executeTest(
      "SUKSES",
      "Membuat Peminjaman Buku",
      "POST",
      "/pinjaman",
      201,
      undefined,
      { Authorization: `Bearer ${userToken}` },
      {
        bukuId: bukuTest.id,
      }
    );

    const pinjamanId = (pinjamRes.resJson?.data as { id?: number })?.id;

    if (pinjamanId) {
      await executeTest(
        "SUKSES",
        "Mengembalikan Buku Pinjaman oleh Staf",
        "PATCH",
        `/pinjaman/${pinjamanId}/kembali`,
        200,
        undefined,
        { Authorization: `Bearer ${staffToken}` }
      );
    }

    // ── JALUR KEGAGALAN ──────────────────────────────────────
    console.log("\n>>> PENGUJIAN JALUR KEGAGALAN (FAILURE PATH) <<<");

    await executeTest(
      "KEGAGALAN",
      "Route Tidak Ditemukan",
      "GET",
      "/api/route-yang-pasti-tidak-ada-404",
      404,
      "NOT_FOUND"
    );

    await executeTest(
      "KEGAGALAN",
      "Buku ID Tidak Ditemukan",
      "GET",
      "/api/buku/999999",
      404,
      "NOT_FOUND",
      { Authorization: `Bearer ${userToken}` }
    );

    await executeTest(
      "KEGAGALAN",
      "ID Route Parameter Tidak Valid (String)",
      "GET",
      "/api/buku/bukan_angka",
      400,
      "VALIDATION_ERROR",
      { Authorization: `Bearer ${userToken}` }
    );

    await executeTest(
      "KEGAGALAN",
      "Registrasi dengan Nama Kosong",
      "POST",
      "/auth/register",
      400,
      "VALIDATION_ERROR",
      {},
      { nama: "", email: "valid@test.com", password: "Password123!" }
    );

    await executeTest(
      "KEGAGALAN",
      "Registrasi Email Duplikat (Prisma/Logical Conflict)",
      "POST",
      "/auth/register",
      409,
      "CONFLICT",
      {},
      {
        nama: "User Duplikat",
        email: "staf.operasional@test.com",
        password: "Password123!",
      }
    );

    await executeTest(
      "KEGAGALAN",
      "Login dengan Password Salah",
      "POST",
      "/auth/login",
      401,
      "UNAUTHORIZED",
      {},
      {
        email: "staf.operasional@test.com",
        password: "PasswordSalahTotal!",
      }
    );

    await executeTest(
      "KEGAGALAN",
      "Akses Endpoint Buku Tanpa Token",
      "GET",
      "/api/buku",
      401,
      "UNAUTHORIZED"
    );

    await executeTest(
      "KEGAGALAN",
      "Akses Endpoint Buku dengan Token Palsu",
      "GET",
      "/api/buku",
      401,
      "UNAUTHORIZED",
      { Authorization: "Bearer token_palsu_random_123" }
    );

    await executeTest(
      "KEGAGALAN",
      "Akses Endpoint Khusus Staf oleh Role Pengguna (Forbidden)",
      "POST",
      "/api/buku",
      403,
      "FORBIDDEN",
      { Authorization: `Bearer ${userToken}` },
      {
        judul: "Buku Ilegal",
        penulis: "Hacker",
        tahun: 2026,
      }
    );

    if (pinjamanId) {
      await executeTest(
        "KEGAGALAN",
        "Mengembalikan Buku Dua Kali oleh Staf (Conflict)",
        "PATCH",
        `/pinjaman/${pinjamanId}/kembali`,
        409,
        "CONFLICT",
        { Authorization: `Bearer ${staffToken}` }
      );
    }

    await executeTest(
      "KEGAGALAN",
      "Format JSON Rusak / SyntaxError",
      "POST",
      "/auth/login",
      400,
      "BAD_REQUEST",
      { "Content-Type": "application/json" },
      "{ json_rusak: tanpa_tutup"
    );

    const largePayload = "A".repeat(15 * 1024); // 15 KB (melebihi 10KB)
    await executeTest(
      "KEGAGALAN",
      "Payload Terlalu Besar (> 10KB)",
      "POST",
      "/auth/register",
      413,
      "PAYLOAD_TOO_LARGE",
      { "Content-Type": "application/json" },
      JSON.stringify({ data: largePayload })
    );

    console.log("\n============================================================");
    console.log("          RINGKASAN AKHIR PENGUJIAN FINAL PROJECT UAS       ");
    console.log("============================================================");
    const totalPassed = testResults.filter((t) => t.passed).length;
    console.log(`Total Pengujian : ${testResults.length}`);
    console.log(`Pengujian Lolos : ${totalPassed} / ${testResults.length}`);
    console.log(`Status Kelulusan: ${totalPassed === testResults.length ? "SEMPURNA (100% PASS)" : "ADA KEGAGALAN"}`);
    console.log("============================================================\n");

  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runAllTugasTests().catch((err) => {
  console.error("Gagal menjalankan tes tugas:", err);
  process.exit(1);
});
