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

describe("Manajemen Pengguna (/pengguna)", () => {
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

  it("GET /pengguna oleh staf mengembalikan daftar pengguna tanpa passwordHash", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/pengguna", {
      token: ctx.staffToken,
    });

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");

    const data = json?.data as Array<Record<string, unknown>>;
    assert.equal(data.length, 2);
    assert.equal(data[0]?.passwordHash, undefined);
  });

  it("POST /pengguna oleh staf berhasil menambahkan pengguna baru", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: ctx.staffToken,
      body: {
        nama: "Dewi Lestari",
        email: "dewi@test.com",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(json?.status, "success");

    const data = json?.data as Record<string, unknown>;
    assert.equal(typeof data.id, "number");
    assert.equal(data.nama, "Dewi Lestari");
    assert.equal(data.email, "dewi@test.com");
  });

  it("POST /pengguna menolak email tidak valid dengan status 400 dan details", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: ctx.staffToken,
      body: {
        nama: "Dewi Lestari",
        email: "format-salah",
      },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).field,
      "email"
    );
  });

  it("POST /pengguna menolak email duplikat dengan status 409 dan code CONFLICT", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: ctx.staffToken,
      body: {
        nama: "Duplikat User",
        email: "user@test.com",
      },
    });

    assertErrorContract(res, json, {
      status: 409,
      code: "CONFLICT",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).field,
      "email"
    );
  });

  it("GET /pengguna menolak akses role pengguna biasa dengan status 403", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/pengguna", {
      token: ctx.userToken,
    });

    assertErrorContract(res, json, {
      status: 403,
      code: "FORBIDDEN",
    });
  });

  it("POST /pengguna menolak nama kosong dengan status 400", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: ctx.staffToken,
      body: {
        nama: "",
        email: "namakosong@test.com",
      },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });

    assert.equal(
      (json?.details as Record<string, unknown>).field,
      "nama"
    );
  });

  it("GET & POST /pengguna menolak akses tanpa token dengan status 401 dan POST oleh role pengguna dengan 403", async () => {
    const noTokenGet = await apiRequest(baseUrl, "GET", "/pengguna");
    assertErrorContract(noTokenGet.res, noTokenGet.json, {
      status: 401,
      code: "UNAUTHORIZED",
    });

    const forbiddenPost = await apiRequest(baseUrl, "POST", "/pengguna", {
      token: ctx.userToken,
      body: { nama: "User Ilegal", email: "ilegal@test.com" },
    });
    assertErrorContract(forbiddenPost.res, forbiddenPost.json, {
      status: 403,
      code: "FORBIDDEN",
    });
  });
});