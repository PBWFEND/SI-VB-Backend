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

describe("Peminjaman & Pengembalian (/pinjaman)", () => {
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

  it("POST /pinjaman berhasil mencatat peminjaman dan mengurangi stok buku", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuTersediaId },
    });

    assert.equal(res.status, 201);
    assert.equal(json?.status, "success");

    const data = json?.data as Record<string, unknown>;

    assert.equal(typeof data.id, "number");
    assert.equal(data.bukuId, ctx.bukuTersediaId);
    assert.equal(data.penggunaId, ctx.userId);
    assert.equal(data.tanggalKembali, null);

    const bukuDetail = await apiRequest(
      baseUrl,
      "GET",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.userToken }
    );

    assert.equal(
      (bukuDetail.json?.data as Record<string, unknown>).stok,
      4
    );
  });

  it("PATCH /pinjaman/:id/kembali oleh staf berhasil mengembalikan buku dan menambah stok", async () => {
    const created = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuTersediaId },
    });

    const pinjamanId = (
      created.json?.data as Record<string, unknown>
    ).id as number;

    const { res, json } = await apiRequest(
      baseUrl,
      "PATCH",
      `/pinjaman/${pinjamanId}/kembali`,
      { token: ctx.staffToken }
    );

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");

    const data = json?.data as Record<string, unknown>;

    assert.equal(data.id, pinjamanId);
    assert.notEqual(data.tanggalKembali, null);

    const bukuDetail = await apiRequest(
      baseUrl,
      "GET",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.userToken }
    );

    assert.equal(
      (bukuDetail.json?.data as Record<string, unknown>).stok,
      5
    );
  });

  it("GET /pinjaman oleh staf mengembalikan daftar peminjaman", async () => {
    await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuTersediaId },
    });

    const { res, json } = await apiRequest(baseUrl, "GET", "/pinjaman", {
      token: ctx.staffToken,
    });

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");

    const data = json?.data as Array<Record<string, unknown>>;

    assert.equal(data.length, 1);
    assert.equal(data[0]?.bukuId, ctx.bukuTersediaId);
  });

  it("POST /pinjaman menolak bukuId non-positif dengan status 400 dan details", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: -1 },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).field,
      "bukuId"
    );
  });

  it("POST /pinjaman menolak body kosong dengan status 400", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: {},
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).field,
      "bukuId"
    );
  });

  it("POST /pinjaman mengembalikan 404 ketika buku tidak ditemukan", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: 999999 },
    });

    assertErrorContract(res, json, {
      status: 404,
      code: "NOT_FOUND",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).resource,
      "buku"
    );
  });

  it("POST /pinjaman menolak peminjaman buku dengan stok habis dengan status 409", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuHabisId },
    });

    assertErrorContract(res, json, {
      status: 409,
      code: "CONFLICT",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).reason,
      "out_of_stock"
    );
  });

  it("PATCH /pinjaman/:id/kembali menolak pengembalian ganda dengan status 409", async () => {
    const created = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuTersediaId },
    });

    const pinjamanId = (
      created.json?.data as Record<string, unknown>
    ).id as number;

    await apiRequest(
      baseUrl,
      "PATCH",
      `/pinjaman/${pinjamanId}/kembali`,
      { token: ctx.staffToken }
    );

    const secondReturn = await apiRequest(
      baseUrl,
      "PATCH",
      `/pinjaman/${pinjamanId}/kembali`,
      { token: ctx.staffToken }
    );

    assertErrorContract(secondReturn.res, secondReturn.json, {
      status: 409,
      code: "CONFLICT",
      requireDetails: true,
    });

    assert.equal(
      (secondReturn.json?.details as Record<string, unknown>).reason,
      "already_returned"
    );
  });
});