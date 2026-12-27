import "./helpers/test-env.js";
import { describe, it, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import {
  type SeedContext,
  startTestServer,
  stopTestServer,
  resetAndSeed,
  apiRequest,
  assertErrorContract,
} from "./helpers/test-utils.js";

describe("Kontrak Response Error, Health, dan Determinisme Pengujian", () => {
  let server: Server;
  let baseUrl = "";
  let ctx: SeedContext;

  before(async () => {
    const started = await startTestServer();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    ctx = await resetAndSeed();
  });

  after(async () => {
    await stopTestServer(server);
  });

  it("GET /health mengembalikan status OK dan header X-Request-Id", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/health");

    assert.equal(res.status, 200);
    assert.equal(json?.status, "OK");
    assert.equal(json?.requestId, res.headers.get("x-request-id"));
  });

  it("Kontrak response error memeriksa status, code, details, dan requestId secara lengkap", async () => {
    const customRequestId = "req-contract-check-001";
    const { res, json } = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: ctx.staffToken,
      headers: { "X-Request-Id": customRequestId },
      body: {
        judul: "AB",
        penulis: "Penulis Uji",
        tahun: 2024,
        stok: 1,
      },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
      expectedRequestId: customRequestId,
    });
    assert.deepEqual(json?.details, {
      field: "judul",
      min: 3,
      max: 100,
    });
  });

  it("Menjalankan ulang skenario uji dari keadaan awal menghasilkan output yang identik (deterministik)", async () => {
    const runScenario = async () => {
      const localCtx = await resetAndSeed();

      const createBook = await apiRequest(baseUrl, "POST", "/api/buku", {
        token: localCtx.staffToken,
        body: {
          judul: "Buku Deterministik",
          penulis: "Penulis Konsisten",
          tahun: 2026,
          stok: 3,
        },
      });

      const listBooks = await apiRequest(baseUrl, "GET", "/api/buku", {
        token: localCtx.userToken,
      });

      const invalidBook = await apiRequest(baseUrl, "GET", "/api/buku/999999", {
        token: localCtx.userToken,
      });

      const createdData = createBook.json?.data as Record<string, unknown>;
      const listData = listBooks.json?.data as Array<Record<string, unknown>>;

      return {
        createStatus: createBook.res.status,
        createdId: createdData.id,
        createdJudul: createdData.judul,
        totalBooks: listData.length,
        notFoundStatus: invalidBook.res.status,
        notFoundCode: invalidBook.json?.code,
      };
    };

    const hasilRun1 = await runScenario();
    const hasilRun2 = await runScenario();

    assert.deepEqual(hasilRun1, hasilRun2);
    assert.equal(hasilRun1.createStatus, 201);
    assert.equal(hasilRun1.totalBooks, 3);
    assert.equal(hasilRun1.notFoundStatus, 404);
    assert.equal(hasilRun1.notFoundCode, "NOT_FOUND");
  });
});
