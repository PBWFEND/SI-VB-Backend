import "./helpers/test-env.js";
import { describe, it, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";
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
    assert.equal(data.role, "pengguna");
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

  it("POST /auth/register menolak body bukan objek JSON dan password pendek dengan status 400", async () => {
    const arrayBody = await apiRequest(baseUrl, "POST", "/auth/register", {
      rawBody: "[]",
    });
    assertErrorContract(arrayBody.res, arrayBody.json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });

    const shortPassword = await apiRequest(baseUrl, "POST", "/auth/register", {
      body: {
        nama: "Budi Santoso",
        email: "budi.pendek@test.com",
        password: "123",
      },
    });
    assertErrorContract(shortPassword.res, shortPassword.json, {
      status: 400,
      code: "VALIDATION_ERROR",
      requireDetails: true,
    });
    assert.equal(
      (shortPassword.json?.details as Record<string, unknown>).field,
      "password"
    );
  });

  it("POST /auth/login menolak email tidak terdaftar dengan status 401", async () => {
    const { res, json } = await apiRequest(baseUrl, "POST", "/auth/login", {
      body: {
        email: "tidakada@test.com",
        password: "PasswordAman123!",
      },
    });

    assertErrorContract(res, json, {
      status: 401,
      code: "UNAUTHORIZED",
    });
  });

  it("Endpoint terlindungi menolak token invalid, token kedaluwarsa, dan role tidak sah dengan 401", async () => {
    const tampered = await apiRequest(baseUrl, "GET", "/api/buku", {
      token: `${ctx.userToken}x`,
    });
    assertErrorContract(tampered.res, tampered.json, {
      status: 401,
      code: "UNAUTHORIZED",
    });

    const expiredToken = jwt.sign(
      { sub: ctx.userId, role: "pengguna" },
      env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: -10 }
    );
    const expired = await apiRequest(baseUrl, "GET", "/api/buku", {
      token: expiredToken,
    });
    assertErrorContract(expired.res, expired.json, {
      status: 401,
      code: "UNAUTHORIZED",
    });

    const badRoleToken = jwt.sign(
      { sub: ctx.userId, role: "admin" },
      env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1h" }
    );
    const badRole = await apiRequest(baseUrl, "GET", "/api/buku", {
      token: badRoleToken,
    });
    assertErrorContract(badRole.res, badRole.json, {
      status: 401,
      code: "UNAUTHORIZED",
    });

    const wrongScheme = await apiRequest(baseUrl, "GET", "/api/buku", {
      headers: { Authorization: `Basic ${ctx.userToken}` },
    });
    assertErrorContract(wrongScheme.res, wrongScheme.json, {
      status: 401,
      code: "UNAUTHORIZED",
    });
  });
});
