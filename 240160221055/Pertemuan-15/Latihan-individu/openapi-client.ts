import "dotenv/config";
import {
  loadOpenApiDocument,
  createOpenApiValidator,
} from "./src/utils/openapi-validator.js";

const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";

function ensureExpectedStatus(
  label: string,
  actualStatus: number,
  expectedStatuses: number[]
): void {
  if (!expectedStatuses.includes(actualStatus)) {
    throw new Error(
      `[${label}] Status HTTP ${actualStatus} tidak sesuai kontrak OpenAPI (diharapkan: ${expectedStatuses.join(", ")})`
    );
  }
}

async function fetchAndValidate<T>(
  label: string,
  url: string,
  options: RequestInit,
  expectedStatuses: number[],
  schemaName: string,
  validate: (schemaName: string, data: unknown) => { valid: boolean; errors: string[] }
): Promise<{ status: number; data: T }> {
  const res = await fetch(url, options);
  ensureExpectedStatus(label, res.status, expectedStatuses);

  const json = (await res.json()) as unknown;
  const result = validate(schemaName, json);

  if (!result.valid) {
    throw new Error(
      `[${label}] Response tidak memenuhi skema ${schemaName}: ${result.errors.join("; ")}`
    );
  }

  console.log(
    `[OK] ${label} -> HTTP ${res.status} | Skema ${schemaName} VALID`
  );
  return { status: res.status, data: json as T };
}

async function main() {
  const doc = loadOpenApiDocument();
  const { validateBySchemaName } = createOpenApiValidator(doc);

  const serverUrl =
    (doc.servers?.[0]?.url as string | undefined) || BASE_URL;
  console.log(`=== OpenAPI Client (Latihan Individu) ===`);
  console.log(`Dokumen  : ${String(doc.info.title)} v${String(doc.info.version)}`);
  console.log(`Server   : ${serverUrl}`);
  console.log(`Paths    : ${Object.keys(doc.paths).join(", ")}`);
  console.log("");

  // 1. Cek GET /health
  if (!doc.paths["/health"]) {
    throw new Error("Path /health tidak ditemukan di openapi.yaml");
  }
  const healthRes = await fetchAndValidate<{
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
  console.log(
    `     Health: ${healthRes.data.status} (requestId: ${healthRes.data.requestId})`
  );

  // 2. Login staf memakai kredensial dev.db hasil seed
  const loginRes = await fetchAndValidate<{
    status: string;
    token: string;
    data: { id: number; nama: string; email: string; role: string };
  }>(
    "POST /auth/login",
    `${BASE_URL}/auth/login`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "staf@test.com",
        password: "StaffPassword123!",
      }),
    },
    [200],
    "ResponsLogin",
    validateBySchemaName
  );
  const token = loginRes.data.token;
  console.log(
    `     Login sebagai: ${loginRes.data.data.nama} (${loginRes.data.data.role})`
  );

  // 3. GET /api/buku (sebelum tambah buku)
  const listBefore = await fetchAndValidate<{
    status: string;
    message: string;
    data: Array<{ id: number; judul: string; penerbit?: string | null }>;
  }>(
    "GET /api/buku (awal)",
    `${BASE_URL}/api/buku`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
    [200],
    "ResponsDaftarBuku",
    validateBySchemaName
  );
  console.log(`     Jumlah buku saat ini: ${listBefore.data.data.length}`);

  // 4. POST /api/buku (menyertakan field opsional penerbit)
  const payloadBuku = {
    judul: "Clean Architecture Client",
    penulis: "Robert C. Martin",
    tahun: 2017,
    stok: 4,
    penerbit: "Prentice Hall",
  };
  const payloadCheck = validateBySchemaName("BukuBaru", payloadBuku);
  if (!payloadCheck.valid) {
    throw new Error(`Payload BukuBaru tidak valid: ${payloadCheck.errors.join("; ")}`);
  }

  const created = await fetchAndValidate<{
    status: string;
    message: string;
    data: { id: number; judul: string; penerbit?: string | null; stok: number };
  }>(
    "POST /api/buku (dengan penerbit)",
    `${BASE_URL}/api/buku`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payloadBuku),
    },
    [201],
    "ResponsBuku",
    validateBySchemaName
  );
  console.log(
    `     Buku dibuat: ID=${created.data.data.id}, judul="${created.data.data.judul}", penerbit="${String(created.data.data.penerbit)}"`
  );

  // 5. GET /api/buku (setelah tambah buku)
  const listAfter = await fetchAndValidate<{
    status: string;
    message: string;
    data: Array<{ id: number; judul: string; penerbit?: string | null }>;
  }>(
    "GET /api/buku (setelah POST)",
    `${BASE_URL}/api/buku`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
    [200],
    "ResponsDaftarBuku",
    validateBySchemaName
  );
  console.log(`     Jumlah buku setelah POST: ${listAfter.data.data.length}`);

  // 6. GET /api/buku/999999 (uji kontrak ResponsError 404)
  const notFoundRes = await fetchAndValidate<{
    status: string;
    code: string;
    message: string;
    requestId: string;
  }>(
    "GET /api/buku/999999 (error 404)",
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
    `     Error tervalidasi: code=${notFoundRes.data.code}, requestId=${notFoundRes.data.requestId}`
  );
  console.log("=== Selesai: seluruh response valid terhadap openapi.yaml ===");
}

main().catch((err) => {
  console.error("[FAIL]", err instanceof Error ? err.message : err);
  process.exit(1);
});
