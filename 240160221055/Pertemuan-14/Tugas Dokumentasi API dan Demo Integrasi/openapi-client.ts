import "dotenv/config";
import {
  loadOpenApiDocument,
  createOpenApiValidator,
} from "./src/utils/openapi-validator.js";

const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

function assertStatus(
  label: string,
  actual: number,
  allowed: number[]
): void {
  if (!allowed.includes(actual)) {
    throw new Error(
      `[${label}] Status HTTP ${actual} tidak sesuai dokumen OpenAPI (diharapkan: ${allowed.join(", ")})`
    );
  }
}

async function callAndValidate<T>(
  label: string,
  url: string,
  init: RequestInit,
  expectedStatuses: number[],
  schemaName: string,
  validate: (name: string, payload: unknown) => { valid: boolean; errors: string[] }
): Promise<{ status: number; body: T }> {
  const res = await fetch(url, init);
  assertStatus(label, res.status, expectedStatuses);

  const rawText = await res.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(`[${label}] Response bukan JSON valid: ${rawText}`);
  }

  const check = validate(schemaName, parsed);
  if (!check.valid) {
    throw new Error(
      `[${label}] Response gagal validasi skema ${schemaName}: ${check.errors.join("; ")}`
    );
  }

  console.log(
    `[VALID] ${label} -> HTTP ${res.status} | Skema ${schemaName} TERPENUHI`
  );
  return { status: res.status, body: parsed as T };
}

async function main() {
  const doc = loadOpenApiDocument();
  const { validateBySchemaName } = createOpenApiValidator(doc);

  const targetServer =
    (doc.servers?.[0]?.url as string | undefined) || BASE_URL;

  console.log("=== OpenAPI Client Sederhana (Tugas Test Suite Endpoint Utama) ===");
  console.log(`Spesifikasi : ${String(doc.info.title)} v${String(doc.info.version)}`);
  console.log(`Server      : ${targetServer}`);
  console.log(`Tags        : ${(doc.tags ?? []).map((t) => String(t.name)).join(", ")}`);
  console.log(`Total Paths : ${Object.keys(doc.paths).length} (${Object.keys(doc.paths).join(", ")})`);
  console.log("");

  // 1. Verifikasi endpoint /health dari dokumen OpenAPI
  if (!doc.paths["/health"]) {
    throw new Error("Path /health tidak ditemukan dalam dokumen OpenAPI");
  }
  const health = await callAndValidate<{
    status: string;
    message: string;
    requestId: string;
  }>(
    "GET /health",
    `${BASE_URL}/health`,
    { method: "GET" },
    [200],
    "ResponsHealth",
    validateBySchemaName
  );
  console.log(`        status=${health.body.status}, requestId=${health.body.requestId}`);

  // 2. Autentikasi via POST /auth/login memakai kredensial seed dev.db
  if (!doc.paths["/auth/login"]) {
    throw new Error("Path /auth/login tidak ditemukan dalam dokumen OpenAPI");
  }
  const loginPayload = {
    email: "staf@test.com",
    password: "StaffPassword123!",
  };
  const loginReqCheck = validateBySchemaName("LoginRequest", loginPayload);
  if (!loginReqCheck.valid) {
    throw new Error(`LoginRequest tidak valid: ${loginReqCheck.errors.join("; ")}`);
  }

  const login = await callAndValidate<{
    status: string;
    token: string;
    data: { id: number; nama: string; email: string; role?: string };
  }>(
    "POST /auth/login",
    `${BASE_URL}/auth/login`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginPayload),
    },
    [200],
    "ResponsLogin",
    validateBySchemaName
  );
  const token = login.body.token;
  console.log(`        Akun aktif: ${login.body.data.nama} (${login.body.data.role ?? "-"})`);

  // 3. Mengambil daftar buku (GET /api/buku) dan memvalidasi skema sebelum membaca data
  const daftarBuku = await callAndValidate<{
    status: string;
    data: Array<{ id: number; judul: string; stok: number }>;
  }>(
    "GET /api/buku",
    `${BASE_URL}/api/buku`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
    [200],
    "ResponsDaftarBuku",
    validateBySchemaName
  );
  console.log(`        Total buku terdaftar: ${daftarBuku.body.data.length}`);

  // 4. Membuat buku baru (POST /api/buku) setelah memvalidasi request body
  const bukuBaruPayload = {
    judul: "Domain Driven Design OpenAPI",
    penulis: "Eric Evans",
    tahun: 2003,
    stok: 3,
  };
  const bukuReqCheck = validateBySchemaName("BukuBaru", bukuBaruPayload);
  if (!bukuReqCheck.valid) {
    throw new Error(`BukuBaru tidak valid: ${bukuReqCheck.errors.join("; ")}`);
  }

  const bukuBaru = await callAndValidate<{
    status: string;
    data: { id: number; judul: string; stok: number };
  }>(
    "POST /api/buku",
    `${BASE_URL}/api/buku`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(bukuBaruPayload),
    },
    [201],
    "ResponsBuku",
    validateBySchemaName
  );
  const createdBookId = bukuBaru.body.data.id;
  console.log(`        Buku baru dibuat: id=${createdBookId}, judul="${bukuBaru.body.data.judul}", stok=${bukuBaru.body.data.stok}`);

  // 5. Meminjam buku baru (POST /pinjaman) dan mengembalikannya (PATCH /pinjaman/{id}/kembali)
  const pinjam = await callAndValidate<{
    status: string;
    data: { id: number; buku: { stok: number }; tanggalKembali: string | null };
  }>(
    "POST /pinjaman",
    `${BASE_URL}/pinjaman`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bukuId: createdBookId }),
    },
    [201],
    "ResponsPinjaman",
    validateBySchemaName
  );
  const pinjamanId = pinjam.body.data.id;
  console.log(`        Pinjaman dicatat: id=${pinjamanId}, stok sisa=${pinjam.body.data.buku.stok}`);

  const kembali = await callAndValidate<{
    status: string;
    data: { id: number; buku: { stok: number }; tanggalKembali: string | null };
  }>(
    `PATCH /pinjaman/${pinjamanId}/kembali`,
    `${BASE_URL}/pinjaman/${pinjamanId}/kembali`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    },
    [200],
    "ResponsPinjaman",
    validateBySchemaName
  );
  console.log(`        Buku dikembalikan pada=${kembali.body.data.tanggalKembali}, stok kembali=${kembali.body.data.buku.stok}`);

  // 6. Memverifikasi skema error (GET /api/buku/999999 -> HTTP 404 ResponsError)
  const notFound = await callAndValidate<{
    status: string;
    code: string;
    message: string;
    details?: Record<string, unknown>;
    requestId: string;
  }>(
    "GET /api/buku/999999 (uji kontrak error)",
    `${BASE_URL}/api/buku/999999`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
    [404],
    "ResponsError",
    validateBySchemaName
  );
  console.log(
    `        Error terverifikasi: code=${notFound.body.code}, details=${JSON.stringify(notFound.body.details)}, requestId=${notFound.body.requestId}`
  );
  console.log("=== Seluruh pemeriksaan status dan skema OpenAPI berhasil ===");
}

main().catch((err) => {
  console.error("[ERROR]", err instanceof Error ? err.message : err);
  process.exit(1);
});
