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
import {
  loadOpenApiDocument,
  createOpenApiValidator,
} from "./src/utils/openapi-validator.js";

let server: Server;
let baseUrl = "";
let staffToken = "";

async function resetDbForOpenApiTests() {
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

  await prisma.pengguna.create({
    data: {
      nama: "Anggota Perpustakaan",
      email: "user@test.com",
      passwordHash: userHash,
      role: "pengguna",
    },
  });

  await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 5,
      penerbit: "Bentang Pustaka",
    },
  });

  staffToken = jwt.sign(
    { sub: staff.id, role: staff.role },
    env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

describe("Kontrak OpenAPI - Latihan Individu", () => {
  const doc = loadOpenApiDocument();
  const { validateBySchemaName } = createOpenApiValidator(doc);

  before(async () => {
    server = await new Promise((resolve) => {
      const s = app.listen(0, () => resolve(s));
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  beforeEach(async () => {
    await resetDbForOpenApiTests();
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prisma.$disconnect();
  });

  it("1. Field opsional penerbit ada di BukuBaru & Buku dan contohnya valid", () => {
    const bukuBaru = doc.components.schemas.BukuBaru as {
      required: string[];
      properties: Record<string, unknown>;
      example: Record<string, unknown>;
    };
    const buku = doc.components.schemas.Buku as {
      required: string[];
      properties: Record<string, unknown>;
      example: Record<string, unknown>;
    };

    assert.ok(bukuBaru.properties.penerbit, "BukuBaru harus memiliki property penerbit");
    assert.ok(buku.properties.penerbit, "Buku harus memiliki property penerbit");
    assert.equal(bukuBaru.required.includes("penerbit"), false, "penerbit harus opsional pada BukuBaru");
    assert.equal(buku.required.includes("penerbit"), false, "penerbit harus opsional pada Buku");

    // Validasi contoh bawaan (dengan penerbit)
    assert.equal(validateBySchemaName("BukuBaru", bukuBaru.example).valid, true);
    assert.equal(validateBySchemaName("Buku", buku.example).valid, true);

    // Validasi tanpa penerbit (opsional) dan dengan penerbit null
    const tanpaPenerbit = { judul: "Clean Code", penulis: "Robert C. Martin", tahun: 2008, stok: 3 };
    assert.equal(validateBySchemaName("BukuBaru", tanpaPenerbit).valid, true);

    const bukuNullPenerbit = { ...buku.example, penerbit: null };
    assert.equal(validateBySchemaName("Buku", bukuNullPenerbit).valid, true);

    // Validasi penerbit tidak valid (< 2 karakter)
    const penerbitPendek = { ...bukuBaru.example, penerbit: "A" };
    assert.equal(validateBySchemaName("BukuBaru", penerbitPendek).valid, false);
  });

  it("2. POST /api/buku mendokumentasikan status 429 dengan skema ResponsError", () => {
    const postBuku = (doc.paths["/api/buku"] as Record<string, unknown>).post as {
      responses: Record<string, { content?: { "application/json"?: { schema?: { $ref?: string }; example?: unknown } } }>;
    };
    const resp429 = postBuku.responses["429"];
    assert.ok(resp429, "Status 429 harus ada pada POST /api/buku");
    assert.equal(
      resp429.content?.["application/json"]?.schema?.$ref,
      "#/components/schemas/ResponsError"
    );
    const check = validateBySchemaName(
      "ResponsError",
      resp429.content?.["application/json"]?.example
    );
    assert.equal(check.valid, true);
  });

  it("3. Contoh ResponsError bernilai INTERNAL dan skema masih menerimanya", () => {
    const responsError = doc.components.schemas.ResponsError as {
      properties: { code: { type: string; enum?: unknown[]; example: string } };
      example: { code: string };
    };
    assert.equal(responsError.example.code, "INTERNAL");
    assert.equal(responsError.properties.code.example, "INTERNAL");
    assert.equal(
      responsError.properties.code.enum,
      undefined,
      "Property code hanya type: string tanpa enum sehingga nilai apapun tetap lolos"
    );

    const check = validateBySchemaName("ResponsError", responsError.example);
    assert.equal(check.valid, true);
  });

  it("4. maxLength judul diubah menjadi 50, test contoh tetap lulus, namun judul 60 karakter ditolak kontrak", () => {
    const bukuBaru = doc.components.schemas.BukuBaru as {
      properties: { judul: { maxLength: number } };
      example: Record<string, unknown>;
    };
    const buku = doc.components.schemas.Buku as {
      properties: { judul: { maxLength: number } };
      example: Record<string, unknown>;
    };

    assert.equal(bukuBaru.properties.judul.maxLength, 50);
    assert.equal(buku.properties.judul.maxLength, 50);

    // Contoh di dokumen masih <= 50 karakter sehingga test contoh tetap lulus!
    assert.equal(validateBySchemaName("BukuBaru", bukuBaru.example).valid, true);
    assert.equal(validateBySchemaName("Buku", buku.example).valid, true);

    // Namun payload 60 karakter (valid di backend 3-100 char) akan DITOLAK oleh skema OpenAPI maxLength: 50
    const judul60 = "J".repeat(60);
    const check60 = validateBySchemaName("BukuBaru", {
      ...bukuBaru.example,
      judul: judul60,
    });
    assert.equal(check60.valid, false);
  });

  it("5. Endpoint DELETE /api/buku/{id} beserta status 204 dan 404 terdokumentasi", () => {
    const bukuIdPath = doc.paths["/api/buku/{id}"] as Record<string, unknown>;
    const delOp = bukuIdPath.delete as {
      parameters?: Array<{ $ref?: string }>;
      responses: Record<string, unknown>;
    };
    assert.ok(delOp, "Method delete harus terdokumentasi pada /api/buku/{id}");
    assert.ok(delOp.responses["204"], "Status 204 harus tercantum pada DELETE /api/buku/{id}");
    assert.ok(delOp.responses["404"], "Status 404 harus tercantum pada DELETE /api/buku/{id}");
  });

  it("6. Endpoint /openapi.json, /docs/, serta response HTTP POST/GET/DELETE sesuai kontrak OpenAPI", async () => {
    const specRes = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(specRes.status, 200);
    const specJson = (await specRes.json()) as { openapi: string };
    assert.equal(specJson.openapi, "3.0.3");

    const docsRes = await fetch(`${baseUrl}/docs/`);
    assert.equal(docsRes.status, 200);
    const docsHtml = await docsRes.text();
    assert.match(docsHtml, /Swagger UI/i);

    // POST /api/buku dengan field penerbit opsional -> 201 sesuai ResponsBuku
    const createRes = await fetch(`${baseUrl}/api/buku`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        judul: "Designing Data Systems",
        penulis: "Martin Kleppmann",
        tahun: 2017,
        stok: 7,
        penerbit: "O'Reilly Media",
      }),
    });
    assert.equal(createRes.status, 201);
    const createJson = (await createRes.json()) as {
      data: { id: number; penerbit: string | null };
    };
    assert.equal(createJson.data.penerbit, "O'Reilly Media");
    const validCreate = validateBySchemaName("ResponsBuku", createJson);
    assert.equal(validCreate.valid, true, validCreate.errors.join("; "));

    // DELETE /api/buku/:id -> 204
    const delRes = await fetch(`${baseUrl}/api/buku/${createJson.data.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.equal(delRes.status, 204);

    // DELETE lagi -> 404 sesuai ResponsError
    const del404Res = await fetch(`${baseUrl}/api/buku/${createJson.data.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    assert.equal(del404Res.status, 404);
    const del404Json = await del404Res.json();
    const validErr = validateBySchemaName("ResponsError", del404Json);
    assert.equal(validErr.valid, true, validErr.errors.join("; "));
  });
});
