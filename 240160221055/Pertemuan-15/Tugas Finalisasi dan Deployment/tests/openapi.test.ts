import "./helpers/test-env.js";
import { describe, it, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import {
  startTestServer,
  stopTestServer,
  resetAndSeed,
  apiRequest,
  type SeedContext,
} from "./helpers/test-utils.js";
import {
  loadOpenApiDocument,
  createOpenApiValidator,
} from "../src/utils/openapi-validator.js";

let server: Server;
let baseUrl = "";
let seed: SeedContext;

describe("Kontrak OpenAPI & Kesesuaian Response Nyata", () => {
  const doc = loadOpenApiDocument();
  const { validateBySchemaName } = createOpenApiValidator(doc);

  before(async () => {
    const started = await startTestServer();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    seed = await resetAndSeed();
  });

  after(async () => {
    await stopTestServer(server);
  });

  it("1. Struktur dokumen OpenAPI 3.0.3 lengkap (info, servers, tags, paths, components)", () => {
    assert.equal(doc.openapi, "3.0.3");
    assert.ok(doc.info?.title && doc.info?.version);
    assert.ok(Array.isArray(doc.servers) && doc.servers.length >= 1);
    assert.ok(Array.isArray(doc.tags) && doc.tags.length >= 4);
    assert.ok(doc.components?.securitySchemes?.bearerAuth);
    assert.ok(doc.components?.parameters?.IdBukuPath);
    assert.ok(doc.components?.parameters?.IdPinjamanPath);
    assert.ok(doc.components?.responses?.BadRequestError);
    assert.ok(doc.components?.responses?.NotFoundError);
    assert.ok(doc.components?.responses?.TooManyRequestsError);

    const expectedPaths = [
      "/health",
      "/auth/register",
      "/auth/login",
      "/api/buku",
      "/api/buku/{id}",
      "/pengguna",
      "/pinjaman",
      "/pinjaman/{id}/kembali",
    ];
    for (const p of expectedPaths) {
      assert.ok(doc.paths[p], `Path ${p} wajib ada di openapi.yaml`);
    }
  });

  it("2. Dokumentasi error mencakup status error, ErrorCode enum, details, dan requestId", () => {
    const errorCode = doc.components.schemas.ErrorCode as {
      type: string;
      enum: string[];
    };
    assert.equal(errorCode.type, "string");
    for (const expectedCode of [
      "VALIDATION_ERROR",
      "NOT_FOUND",
      "UNAUTHORIZED",
      "FORBIDDEN",
      "CONFLICT",
      "PAYLOAD_TOO_LARGE",
      "BAD_REQUEST",
      "TOO_MANY_REQUESTS",
      "DATABASE_ERROR",
      "INTERNAL_SERVER_ERROR",
    ]) {
      assert.ok(errorCode.enum.includes(expectedCode), `ErrorCode harus memuat ${expectedCode}`);
    }

    const respErr = doc.components.schemas.ResponsError as {
      required: string[];
      properties: Record<string, unknown>;
    };
    assert.deepEqual(respErr.required, ["status", "code", "message", "requestId"]);
    assert.ok(respErr.properties.details, "ResponsError harus mendokumentasikan details");
    assert.ok(respErr.properties.requestId, "ResponsError harus mendokumentasikan requestId");
  });

  it("3. Seluruh contoh pada components.schemas dan components.responses sesuai skema OpenAPI", () => {
    for (const [schemaName, schemaObj] of Object.entries(doc.components.schemas)) {
      const typed = schemaObj as { example?: unknown };
      if (typed.example !== undefined) {
        const res = validateBySchemaName(schemaName, typed.example);
        assert.equal(
          res.valid,
          true,
          `Contoh schema ${schemaName} tidak valid: ${res.errors.join("; ")}`
        );
      }
    }

    for (const [respName, respObj] of Object.entries(doc.components.responses ?? {})) {
      const typed = respObj as {
        content?: { "application/json"?: { example?: unknown } };
      };
      const ex = typed.content?.["application/json"]?.example;
      if (ex !== undefined) {
        const res = validateBySchemaName("ResponsError", ex);
        assert.equal(
          res.valid,
          true,
          `Contoh response error ${respName} tidak valid: ${res.errors.join("; ")}`
        );
      }
    }
  });

  it("4. Endpoint /openapi.json dan /docs/ dapat diakses dengan status 200", async () => {
    const spec = await apiRequest(baseUrl, "GET", "/openapi.json");
    assert.equal(spec.res.status, 200);
    assert.equal(spec.json?.openapi, "3.0.3");

    const docs = await apiRequest(baseUrl, "GET", "/docs/");
    assert.equal(docs.res.status, 200);
    assert.match(docs.text, /Swagger UI/i);
  });

  it("5. Response nyata seluruh endpoint utama (sukses & error) sesuai skema OpenAPI", async () => {
    const assertSchema = (schemaName: string, body: unknown, label: string) => {
      const check = validateBySchemaName(schemaName, body);
      assert.equal(
        check.valid,
        true,
        `${label} gagal validasi ${schemaName}: ${check.errors.join("; ")}`
      );
    };

    // GET /health -> 200 ResponsHealth
    const health = await apiRequest(baseUrl, "GET", "/health");
    assert.equal(health.res.status, 200);
    assertSchema("ResponsHealth", health.json, "GET /health");

    // POST /auth/register -> 201 ResponsRegister & 409 ResponsError
    const regOk = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Anggota OpenAPI",
        email: "openapi.user@test.com",
        password: "PasswordAman123!",
      },
    });
    assert.equal(regOk.res.status, 201);
    assertSchema("ResponsRegister", regOk.json, "POST /auth/register (201)");

    const regDup = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Duplikat",
        email: "staf@test.com",
        password: "PasswordAman123!",
      },
    });
    assert.equal(regDup.res.status, 409);
    assertSchema("ResponsError", regDup.json, "POST /auth/register (409)");

    // POST /auth/login -> 200 ResponsLogin & 401 ResponsError
    const loginOk = await apiRequest(baseUrl, "POST", "/auth/login", {
      body: { email: "staf@test.com", password: "StaffPassword123!" },
    });
    assert.equal(loginOk.res.status, 200);
    assertSchema("ResponsLogin", loginOk.json, "POST /auth/login (200)");

    const loginFail = await apiRequest(baseUrl, "POST", "/auth/login", {
      body: { email: "staf@test.com", password: "SalahPassword!" },
    });
    assert.equal(loginFail.res.status, 401);
    assertSchema("ResponsError", loginFail.json, "POST /auth/login (401)");

    // GET /api/buku & GET /api/buku/:id
    const bukuList = await apiRequest(baseUrl, "GET", "/api/buku", {
      token: seed.userToken,
    });
    assert.equal(bukuList.res.status, 200);
    assertSchema("ResponsDaftarBuku", bukuList.json, "GET /api/buku (200)");

    const bukuDetail = await apiRequest(
      baseUrl,
      "GET",
      `/api/buku/${seed.bukuTersediaId}`,
      { token: seed.userToken }
    );
    assert.equal(bukuDetail.res.status, 200);
    assertSchema("ResponsBuku", bukuDetail.json, "GET /api/buku/:id (200)");

    const buku404 = await apiRequest(baseUrl, "GET", "/api/buku/999999", {
      token: seed.userToken,
    });
    assert.equal(buku404.res.status, 404);
    assertSchema("ResponsError", buku404.json, "GET /api/buku/:id (404)");

    // POST, PATCH, DELETE /api/buku
    const bukuCreate = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: seed.staffToken,
      body: {
        judul: "Clean Architecture",
        penulis: "Robert C. Martin",
        tahun: 2017,
        stok: 4,
      },
    });
    assert.equal(bukuCreate.res.status, 201);
    assertSchema("ResponsBuku", bukuCreate.json, "POST /api/buku (201)");
    const createdBookId = (bukuCreate.json?.data as { id: number }).id;

    const bukuInvalid = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: seed.staffToken,
      body: { judul: "A", penulis: "R", tahun: 100, stok: -1 },
    });
    assert.equal(bukuInvalid.res.status, 400);
    assertSchema("ResponsError", bukuInvalid.json, "POST /api/buku (400)");

    const bukuForbidden = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: seed.userToken,
      body: { judul: "Tidak Boleh", penulis: "User", tahun: 2024, stok: 1 },
    });
    assert.equal(bukuForbidden.res.status, 403);
    assertSchema("ResponsError", bukuForbidden.json, "POST /api/buku (403)");

    const bukuPatch = await apiRequest(
      baseUrl,
      "PATCH",
      `/api/buku/${createdBookId}`,
      {
        token: seed.staffToken,
        body: { stok: 6 },
      }
    );
    assert.equal(bukuPatch.res.status, 200);
    assertSchema("ResponsBuku", bukuPatch.json, "PATCH /api/buku/:id (200)");

    const bukuDelete = await apiRequest(
      baseUrl,
      "DELETE",
      `/api/buku/${createdBookId}`,
      { token: seed.staffToken }
    );
    assert.equal(bukuDelete.res.status, 200);
    assertSchema("ResponsHapusBuku", bukuDelete.json, "DELETE /api/buku/:id (200)");

    // GET & POST /pengguna
    const penggunaList = await apiRequest(baseUrl, "GET", "/pengguna", {
      token: seed.staffToken,
    });
    assert.equal(penggunaList.res.status, 200);
    assertSchema("ResponsDaftarPengguna", penggunaList.json, "GET /pengguna (200)");

    const penggunaCreate = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: seed.staffToken,
      body: { nama: "Anggota Staff", email: "anggota.staff@test.com" },
    });
    assert.equal(penggunaCreate.res.status, 201);
    assertSchema("ResponsPengguna", penggunaCreate.json, "POST /pengguna (201)");

    // GET /pinjaman, POST /pinjaman, PATCH /pinjaman/:id/kembali, and 409 CONFLICT
    const pinjamOk = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: seed.userToken,
      body: { bukuId: seed.bukuTersediaId },
    });
    assert.equal(pinjamOk.res.status, 201);
    assertSchema("ResponsPinjaman", pinjamOk.json, "POST /pinjaman (201)");
    const pinjamanId = (pinjamOk.json?.data as { id: number }).id;

    const pinjamList = await apiRequest(baseUrl, "GET", "/pinjaman?status=aktif", {
      token: seed.staffToken,
    });
    assert.equal(pinjamList.res.status, 200);
    assertSchema("ResponsDaftarPinjaman", pinjamList.json, "GET /pinjaman (200)");

    const pinjamKembali = await apiRequest(
      baseUrl,
      "PATCH",
      `/pinjaman/${pinjamanId}/kembali`,
      { token: seed.staffToken }
    );
    assert.equal(pinjamKembali.res.status, 200);
    assertSchema("ResponsPinjaman", pinjamKembali.json, "PATCH /pinjaman/:id/kembali (200)");

    const pinjamHabis = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: seed.userToken,
      body: { bukuId: seed.bukuHabisId },
    });
    assert.equal(pinjamHabis.res.status, 409);
    assertSchema("ResponsError", pinjamHabis.json, "POST /pinjaman (409)");
  });
});
