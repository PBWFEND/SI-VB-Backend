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

describe("Manajemen Buku (/api/buku)", () => {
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

  it("GET /api/buku mengembalikan daftar seluruh buku", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/api/buku", {
      token: ctx.userToken,
    });

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");
    const data = json?.data as Array<Record<string, unknown>>;
    assert.equal(data.length, 2);
    assert.equal(data[0]?.judul, "Laskar Pelangi");
  });

  it("GET /api/buku/:id mengembalikan detail buku sesuai ID", async () => {
    const { res, json } = await apiRequest(
      baseUrl,
      "GET",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.userToken }
    );

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");
    const data = json?.data as Record<string, unknown>;
    assert.equal(data.id, ctx.bukuTersediaId);
    assert.equal(data.judul, "Laskar Pelangi");
    assert.equal(data.penulis, "Andrea Hirata");
    assert.equal(data.tahun, 2005);
    assert.equal(data.stok, 5);
  });

  it("POST /api/buku oleh staf berhasil menambahkan buku baru", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: ctx.staffToken,
      body: {
        judul: "Clean Architecture",
        penulis: "Robert C. Martin",
        tahun: 2017,
        stok: 4,
      },
    });

    assert.equal(res.status, 201);
    assert.equal(json?.status, "success");
    const data = json?.data as Record<string, unknown>;
    assert.equal(typeof data.id, "number");
    assert.equal(data.judul, "Clean Architecture");
    assert.equal(data.penulis, "Robert C. Martin");
    assert.equal(data.tahun, 2017);
    assert.equal(data.stok, 4);
  });

  it("PATCH /api/buku/:id oleh staf berhasil memperbarui data stok buku", async () => {
    const { res, json } = await apiRequest(
      baseUrl,
      "PATCH",
      `/api/buku/${ctx.bukuTersediaId}`,
      {
        token: ctx.staffToken,
        body: { stok: 12 },
      }
    );

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");
    const data = json?.data as Record<string, unknown>;
    assert.equal(data.id, ctx.bukuTersediaId);
    assert.equal(data.stok, 12);
  });

  it("DELETE /api/buku/:id oleh staf berhasil menghapus buku", async () => {
    const { res, json } = await apiRequest(
      baseUrl,
      "DELETE",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.staffToken }
    );

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");

    const check = await apiRequest(
      baseUrl,
      "GET",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.userToken }
    );
    assertErrorContract(check.res, check.json, {
      status: 404,
      code: "NOT_FOUND",
      requireDetails: true,
    });
  });

  it("POST /api/buku menolak judul lebih dari 100 karakter dengan status 400", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: ctx.staffToken,
      body: {
        judul: "X".repeat(101),
        penulis: "Penulis Uji",
        tahun: 2024,
        stok: 2,
      },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });
    assert.equal((json?.details as Record<string, unknown>).field, "judul");
  });

  it("GET /api/buku/:id menolak parameter ID non-numerik dengan status 400", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/api/buku/abc", {
      token: ctx.userToken,
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });
    assert.equal((json?.details as Record<string, unknown>).field, "id");
  });

  it("GET /api/buku/:id mengembalikan 404 ketika buku tidak ditemukan", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/api/buku/999999", {
      token: ctx.userToken,
    });

    assertErrorContract(res, json, {
      status: 404,
      code: "NOT_FOUND",
      requireDetails: true,
    });
    assert.equal((json?.details as Record<string, unknown>).resource, "buku");
  });

  it("POST /api/buku menolak permintaan tanpa token dengan status 401", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/api/buku", {
      body: {
        judul: "Buku Tanpa Token",
        penulis: "Anonim",
        tahun: 2024,
      },
    });

    assertErrorContract(res, json, {
      status: 401,
      code: "UNAUTHORIZED",
    });
  });

  it("POST /api/buku menolak akses oleh role pengguna dengan status 403", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: ctx.userToken,
      body: {
        judul: "Buku Tidak Berizin",
        penulis: "User Biasa",
        tahun: 2024,
      },
    });

    assertErrorContract(res, json, {
      status: 403,
      code: "FORBIDDEN",
    });
  });

  it("GET /api/buku mendukung filter penulis & stok serta menolak filter stok tidak valid", async () => {
    const tersedia = await apiRequest(
      baseUrl,
      "GET",
      "/api/buku?stok=tersedia",
      { token: ctx.userToken }
    );
    assert.equal(tersedia.res.status, 200);
    assert.equal((tersedia.json?.data as Array<unknown>).length, 1);

    const habis = await apiRequest(baseUrl, "GET", "/api/buku?stok=habis", {
      token: ctx.userToken,
    });
    assert.equal(habis.res.status, 200);
    assert.equal((habis.json?.data as Array<unknown>).length, 1);

    const byAuthor = await apiRequest(
      baseUrl,
      "GET",
      "/api/buku?penulis=Hirata",
      { token: ctx.userToken }
    );
    assert.equal(byAuthor.res.status, 200);
    assert.equal((byAuthor.json?.data as Array<unknown>).length, 1);

    const invalid = await apiRequest(baseUrl, "GET", "/api/buku?stok=banyak", {
      token: ctx.userToken,
    });
    assertErrorContract(invalid.res, invalid.json, {
      status: 400,
      code: "VALIDATION_ERROR",
    });
  });

  it("POST dan PATCH /api/buku menolak stok melebihi batas dan body kosong dengan 400", async () => {
    const tooMuchStock = await apiRequest(baseUrl, "POST", "/api/buku", {
      token: ctx.staffToken,
      body: {
        judul: "Buku Stok Berlebih",
        penulis: "Penulis Uji",
        tahun: 2025,
        stok: 10001,
      },
    });
    assertErrorContract(tooMuchStock.res, tooMuchStock.json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });
    assert.equal(
      (tooMuchStock.json?.details as Record<string, unknown>).field,
      "stok"
    );

    const emptyPatch = await apiRequest(
      baseUrl,
      "PATCH",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.staffToken, body: {} }
    );
    assertErrorContract(emptyPatch.res, emptyPatch.json, {
      status: 400,
      code: "VALIDATION_ERROR",
    });

    const missingPatch = await apiRequest(baseUrl, "PATCH", "/api/buku/999999", {
      token: ctx.staffToken,
      body: { stok: 3 },
    });
    assertErrorContract(missingPatch.res, missingPatch.json, {
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("DELETE /api/buku/:id menolak penghapusan buku yang memiliki riwayat pinjaman dengan 409", async () => {
    const pinjam = await apiRequest(baseUrl, "POST", "/pinjaman", {
      token: ctx.userToken,
      body: { bukuId: ctx.bukuTersediaId },
    });
    assert.equal(pinjam.res.status, 201);

    const del = await apiRequest(
      baseUrl,
      "DELETE",
      `/api/buku/${ctx.bukuTersediaId}`,
      { token: ctx.staffToken }
    );
    assertErrorContract(del.res, del.json, {
      status: 409,
      code: "CONFLICT",
    });
  });
});
