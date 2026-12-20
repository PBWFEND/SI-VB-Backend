import app from "./app.js";
import prisma from "./client.js";
import { hashPassword } from "./src/services/auth.service.js";
import type { Server } from "node:http";

interface TestResult {
  category: string;
  test: string;
  expectedStatus: number | string;
  actualStatus: number | string;
  passed: boolean;
  details?: string | undefined;
}

const results: TestResult[] = [];

function record(
  category: string,
  test: string,
  expectedStatus: number | string,
  actualStatus: number | string,
  passed: boolean,
  details?: string
) {
  results.push({ category, test, expectedStatus, actualStatus, passed, details });
  const icon = passed ? "✅ PASS" : "❌ FAIL";
  console.log(`[${icon}] ${category} -> ${test} | Exp: ${expectedStatus} | Act: ${actualStatus} ${details ? "(" + details + ")" : ""}`);
}

async function runTests() {
  const PORT = 3003;
  const baseUrl = `http://localhost:${PORT}`;

  const server: Server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
  });

  try {
    console.log("=== MEMULAI PENGUJIAN KEAMANAN LENGKAP (TUGAS 2) ===\n");

    // 0. SETUP AKUN TEST DI DATABASE
    const staffPassword = "StaffPassword123!";
    const staffHash = await hashPassword(staffPassword);
    const staffUser = await prisma.pengguna.upsert({
      where: { email: "staf.test@perpustakaan.com" },
      update: { passwordHash: staffHash, role: "staf" },
      create: {
        nama: "Petugas Perpustakaan",
        email: "staf.test@perpustakaan.com",
        passwordHash: staffHash,
        role: "staf",
      },
    });

    const userPassword = "UserPassword123!";
    const userHash = await hashPassword(userPassword);
    const regularUser = await prisma.pengguna.upsert({
      where: { email: "user.test@perpustakaan.com" },
      update: { passwordHash: userHash, role: "pengguna" },
      create: {
        nama: "Pengguna Biasa",
        email: "user.test@perpustakaan.com",
        passwordHash: userHash,
        role: "pengguna",
      },
    });

    // 1. HEALTH CHECK & SECURITY HEADERS (HELMET)
    console.log("\n--- 1. Security Headers (Helmet) ---");
    const healthRes = await fetch(`${baseUrl}/health`);
    const hHeaders = healthRes.headers;
    record("Helmet", "Health Check Status", 200, healthRes.status, healthRes.status === 200);
    record("Helmet", "X-Content-Type-Options: nosniff", "nosniff", hHeaders.get("x-content-type-options") || "none", hHeaders.get("x-content-type-options") === "nosniff");
    record("Helmet", "X-Frame-Options: SAMEORIGIN", "SAMEORIGIN", hHeaders.get("x-frame-options") || "none", hHeaders.get("x-frame-options") === "SAMEORIGIN");
    record("Helmet", "Content-Security-Policy", "present", hHeaders.has("content-security-policy") ? "present" : "missing", hHeaders.has("content-security-policy"));

    // 2. CORS SELEKTIF
    console.log("\n--- 2. CORS Selektif ---");
    const corsOkRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://localhost:5173" },
    });
    record("CORS", "Origin Terdaftar GET Allow Header", "http://localhost:5173", corsOkRes.headers.get("access-control-allow-origin") || "none", corsOkRes.headers.get("access-control-allow-origin") === "http://localhost:5173");

    const corsBadRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: "http://evil-attacker.com" },
    });
    record("CORS", "Origin Tidak Terdaftar GET (No Allow Header)", "none", corsBadRes.headers.get("access-control-allow-origin") || "none", corsBadRes.headers.get("access-control-allow-origin") === null);

    const corsOptOk = await fetch(`${baseUrl}/health`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
      },
    });
    record("CORS", "Preflight OPTIONS Origin Terdaftar", 204, corsOptOk.status, corsOptOk.status === 204);

    const corsOptBad = await fetch(`${baseUrl}/health`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://evil-attacker.com",
        "Access-Control-Request-Method": "POST",
      },
    });
    record("CORS", "Preflight OPTIONS Origin Tidak Terdaftar", 403, corsOptBad.status, corsOptBad.status === 403);

    // 3. BODY SIZE LIMIT (HTTP 413)
    console.log("\n--- 3. Batas Ukuran Body ---");
    const largeBody = JSON.stringify({ email: "a".repeat(12000) });
    const payloadRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: largeBody,
    });
    record("Body Limit", "Payload melebihi 10kb ditolak", 413, payloadRes.status, payloadRes.status === 413);

    // 4. MALFORMED JSON HANDLING (HTTP 400)
    console.log("\n--- 4. Penanganan Malformed JSON ---");
    const malformedJsonRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"email": "broken,}',
    });
    record("JSON Parsing", "Malformed JSON menghasilkan 400", 400, malformedJsonRes.status, malformedJsonRes.status === 400);

    // 5. LOGIN DAN AMBIL TOKEN
    console.log("\n--- Login & Token Generation ---");
    const staffLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "staf.test@perpustakaan.com", password: staffPassword }),
    });
    const staffLoginData = await staffLoginRes.json();
    const staffToken = staffLoginData.accessToken;
    record("Auth", "Login staf berhasil mendapatkan token", 200, staffLoginRes.status, Boolean(staffToken));

    const userLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user.test@perpustakaan.com", password: userPassword }),
    });
    const userLoginData = await userLoginRes.json();
    const userToken = userLoginData.accessToken;
    record("Auth", "Login pengguna biasa berhasil mendapatkan token", 200, userLoginRes.status, Boolean(userToken));

    // 6. INPUT VALIDATION (BODY, QUERY, PARAMS)
    console.log("\n--- 6. Input Validation ---");
    // Register format email salah
    const regEmailBad = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: "Test", email: "bukan-email", password: "Password123!" }),
    });
    record("Validation", "Register format email tidak valid", 400, regEmailBad.status, regEmailBad.status === 400);

    // Register password terlalu pendek
    const regPassShort = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: "Test", email: "valid@email.com", password: "123" }),
    });
    record("Validation", "Register password < 8 karakter", 400, regPassShort.status, regPassShort.status === 400);

    // Register nama kosong
    const regNameEmpty = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: "  ", email: "valid2@email.com", password: "Password123!" }),
    });
    record("Validation", "Register nama kosong/whitespace", 400, regNameEmpty.status, regNameEmpty.status === 400);

    // URL Param :id alfabet
    const paramAlpha = await fetch(`${baseUrl}/buku/abc`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    record("Validation", "URL Param :id alfabet menghasilkan 400", 400, paramAlpha.status, paramAlpha.status === 400);

    // URL Param :id negatif
    const paramNeg = await fetch(`${baseUrl}/buku/-12`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    record("Validation", "URL Param :id negatif menghasilkan 400", 400, paramNeg.status, paramNeg.status === 400);

    // Query param stok tidak valid
    const queryStokBad = await fetch(`${baseUrl}/buku?stok=asal`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    record("Validation", "Query param ?stok=asal menghasilkan 400", 400, queryStokBad.status, queryStokBad.status === 400);

    // Query param penulis melebihi batas panjang
    const longAuthor = "A".repeat(105);
    const queryPenulisBad = await fetch(`${baseUrl}/buku?penulis=${longAuthor}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    record("Validation", "Query param ?penulis panjang > 100 char", 400, queryPenulisBad.status, queryPenulisBad.status === 400);

    // Query param status pinjaman tidak valid
    const queryPinjamanBad = await fetch(`${baseUrl}/pinjaman?status=rusak`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    record("Validation", "Query param ?status pinjaman invalid menghasilkan 400", 400, queryPinjamanBad.status, queryPinjamanBad.status === 400);

    // 7. AUTENTIKASI & AUTHORIZATION (ROLE CHECK)
    console.log("\n--- 7. Authentication & Role Authorization ---");
    // Akses tanpa token
    const noTokenRes = await fetch(`${baseUrl}/buku`);
    record("Auth", "Endpoint buku tanpa token ditolak 401", 401, noTokenRes.status, noTokenRes.status === 401);

    // Akses dengan token palsu / invalid
    const badTokenRes = await fetch(`${baseUrl}/buku`, {
      headers: { Authorization: "Bearer tokentidakvalid123" },
    });
    record("Auth", "Endpoint buku dengan token invalid ditolak 401", 401, badTokenRes.status, badTokenRes.status === 401);

    // Pengguna biasa mencoba akses route khusus staf (POST /buku)
    const userForbiddenRes = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        judul: "Buku Tidak Berhak",
        penulis: "Pengguna Biasa",
        tahun: 2024,
        stok: 5,
      }),
    });
    record("Auth", "Pengguna role 'pengguna' akses route staf ditolak 403", 403, userForbiddenRes.status, userForbiddenRes.status === 403);

    // Staf berhasil menambah buku
    const staffCreateRes = await fetch(`${baseUrl}/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        judul: "Buku Keamanan Sistem Lanjut",
        penulis: "Pakar Keamanan",
        tahun: 2025,
        stok: 10,
      }),
    });
    const staffCreateData = await staffCreateRes.json();
    const createdBookId = staffCreateData.data?.id;
    record("CRUD", "Staf berhasil membuat buku (201)", 201, staffCreateRes.status, staffCreateRes.status === 201);

    // Staf update buku
    if (createdBookId) {
      const staffUpdateRes = await fetch(`${baseUrl}/buku/${createdBookId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ judul: "Buku Keamanan Sistem Lanjut (Edisi 2)" }),
      });
      record("CRUD", "Staf berhasil update buku (200)", 200, staffUpdateRes.status, staffUpdateRes.status === 200);

      // Pengguna pinjam buku
      const borrowRes = await fetch(`${baseUrl}/pinjaman`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          bukuId: createdBookId,
          penggunaId: regularUser.id,
        }),
      });
      const borrowData = await borrowRes.json();
      const borrowId = borrowData.data?.id;
      record("CRUD", "Pengguna berhasil meminjam buku (201)", 201, borrowRes.status, borrowRes.status === 201);

      // Staf kembalikan pinjaman
      if (borrowId) {
        const returnRes = await fetch(`${baseUrl}/pinjaman/${borrowId}/kembali`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${staffToken}` },
        });
        record("CRUD", "Staf berhasil memproses pengembalian buku (200)", 200, returnRes.status, returnRes.status === 200);
      }

      // Staf mencoba menghapus buku yang memiliki riwayat pinjaman (Foreign Key protection -> 409)
      const staffDeleteConflictRes = await fetch(`${baseUrl}/buku/${createdBookId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${staffToken}` },
      });
      record("CRUD", "Hapus buku dengan riwayat pinjaman ditolak 409 Conflict", 409, staffDeleteConflictRes.status, staffDeleteConflictRes.status === 409);

      // Staf membuat buku baru tanpa relasi pinjaman lalu menghapusnya (204 No Content)
      const tempBookRes = await fetch(`${baseUrl}/buku`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({
          judul: "Buku Sementara Untuk Dihapus",
          penulis: "Penulis Anonim",
          tahun: 2023,
          stok: 1,
        }),
      });
      const tempBookData = await tempBookRes.json();
      const tempBookId = tempBookData.data?.id;

      if (tempBookId) {
        const staffDeleteSuccessRes = await fetch(`${baseUrl}/buku/${tempBookId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${staffToken}` },
        });
        record("CRUD", "Staf berhasil menghapus buku tanpa pinjaman (204)", 204, staffDeleteSuccessRes.status, staffDeleteSuccessRes.status === 204);
      }
    }

    // 8. ROUTE 404
    console.log("\n--- 8. Route Not Found ---");
    const notFoundRes = await fetch(`${baseUrl}/api/v1/unknown-endpoint`);
    record("Routing", "Route tidak terdaftar menghasilkan 404", 404, notFoundRes.status, notFoundRes.status === 404);

    // 9. RATE LIMITING (PEMBUKTIAN 429)
    console.log("\n--- 9. Rate Limiting (Pembuktian 429) ---");
    // Pada titik ini, kita sudah melakukan 3 auth requests (largeBody, malformedJson, staffLogin, userLogin -> total 4).
    // Kirim request ke 5 lalu ke 6 untuk memicu HTTP 429.
    let statusKe6 = 0;
    for (let i = 1; i <= 3; i++) {
      const rlRes = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "invalid@email.com", password: "Password123!" }),
      });
      if (rlRes.status === 429) {
        statusKe6 = 429;
        break;
      }
    }
    record("Rate Limit", "Auth rate limit memicu HTTP 429 saat melebihi kuota", 429, statusKe6, statusKe6 === 429);

    console.log("\n=== RINGKASAN HASIL PENGUJIAN ===");
    const passedCount = results.filter((r) => r.passed).length;
    const totalCount = results.length;
    console.log(`Total Pengujian: ${totalCount} | Berhasil: ${passedCount} | Gagal: ${totalCount - passedCount}`);

    if (passedCount === totalCount) {
      console.log("🎉 SEMUA PENGUJIAN BERHASIL 100% (MEMENUHI RUBRIK LEVEL 4 SANGAT BAIK)!");
    } else {
      console.log("⚠️ ADA PENGUJIAN YANG GAGAL");
    }

  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
