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

describe("Autentikasi (/auth/register & /auth/login)", () => {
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

  it("POST /auth/register berhasil mendaftarkan pengguna baru dengan assertion data", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Rina Kartika",
        email: "rina@test.com",
        password: "PasswordAman123!",
      },
    });

    assert.equal(res.status, 201);
    assert.equal(json?.status, "success");
    const data = json?.data as Record<string, unknown>;
    assert.equal(typeof data.id, "number");
    assert.equal(data.nama, "Rina Kartika");
    assert.equal(data.email, "rina@test.com");
    assert.equal(typeof data.createdAt, "string");
    assert.equal(data.passwordHash, undefined);
  });

  it("POST /auth/register menolak format email tidak valid dengan status 400 dan details", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Budi Santoso",
        email: "bukan-email",
        password: "PasswordAman123!",
      },
    });

    assertErrorContract(res, json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });
    assert.equal((json?.details as Record<string, unknown>).field, "email");
  });

  it("POST /auth/register menolak email duplikat dengan status 409 dan code CONFLICT", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Staf Duplikat",
        email: "staf@test.com",
        password: "PasswordAman123!",
      },
    });

    assertErrorContract(res, json, {
      status: 409,
      code: "CONFLICT",
      requireDetails: true,
    });
    assert.equal((json?.details as Record<string, unknown>).field, "email");
  });

  it("POST /auth/login berhasil masuk dan mengembalikan token serta data akun", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/login", {
      body: {
        email: "user@test.com",
        password: "UserPassword123!",
      },
    });

    assert.equal(res.status, 200);
    assert.equal(json?.status, "success");
    assert.equal(typeof json?.token, "string");
    const data = json?.data as Record<string, unknown>;
    assert.equal(data.id, ctx.userId);
    assert.equal(data.email, "user@test.com");
    assert.equal(data.role, "pengguna");
  });

  it("POST /auth/login menolak password salah dengan status 401 dan code UNAUTHORIZED", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/login", {
      body: {
        email: "user@test.com",
        password: "PasswordSalah999!",
      },
    });

    assertErrorContract(res, json, {
      status: 401,
      code: "UNAUTHORIZED",
    });
  });
});
