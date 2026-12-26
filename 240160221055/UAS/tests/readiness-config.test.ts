import "./helpers/test-env.js";
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { startTestServer, stopTestServer, apiRequest } from "./helpers/test-utils.js";
import { bacaKonfigurasi } from "../src/config/env.js";

describe("Readiness (/ready) & Validasi Konfigurasi Environment", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    const started = await startTestServer();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await stopTestServer(server);
  });

  it("GET /health (liveness) mengembalikan 200 OK", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/health");
    assert.equal(res.status, 200);
    assert.equal(json?.status, "OK");
    assert.equal(json?.requestId, res.headers.get("x-request-id"));
  });

  it("GET /ready (readiness) mengembalikan 200 READY beserta status database connected", async () => {
    const { res, json } = await apiRequest(baseUrl, "GET", "/ready");
    assert.equal(res.status, 200);
    assert.equal(json?.status, "READY");
    assert.equal(json?.database, "connected");
    assert.equal(json?.requestId, res.headers.get("x-request-id"));
  });

  it("bacaKonfigurasi memvalidasi seluruh variabel dan melaporkan semua error sekaligus", () => {
    const backup = {
      DATABASE_URL: process.env.DATABASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
      PORT: process.env.PORT,
      NODE_ENV: process.env.NODE_ENV,
      LOG_LEVEL: process.env.LOG_LEVEL,
      CORS_ORIGIN: process.env.CORS_ORIGIN,
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
      BATAS_TUTUP_MS: process.env.BATAS_TUTUP_MS,
    };

    try {
      process.env.DATABASE_URL = "";
      process.env.JWT_SECRET = "pendek";
      process.env.JWT_EXPIRES_IN = "salah";
      process.env.PORT = "70000";
      process.env.NODE_ENV = "staging";
      process.env.LOG_LEVEL = "verbose";
      process.env.CORS_ORIGIN = "bukan-url";
      process.env.BATAS_TUTUP_MS = "0";

      assert.throws(
        () => bacaKonfigurasi(false),
        (err: Error) => {
          assert.match(err.message, /DATABASE_URL/);
          assert.match(err.message, /JWT_SECRET/);
          assert.match(err.message, /JWT_EXPIRES_IN/);
          assert.match(err.message, /PORT/);
          assert.match(err.message, /NODE_ENV/);
          assert.match(err.message, /LOG_LEVEL/);
          assert.match(err.message, /CORS_ORIGIN/);
          assert.match(err.message, /BATAS_TUTUP_MS/);
          return true;
        }
      );
    } finally {
      for (const [k, v] of Object.entries(backup)) {
        if (v === undefined) {
          delete process.env[k];
        } else {
          process.env[k] = v;
        }
      }
    }
  });

  it("bacaKonfigurasi menolak JWT_SECRET placeholder bawaan pada mode production", () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevSecret = process.env.JWT_SECRET;

    try {
      process.env.NODE_ENV = "production";
      process.env.JWT_SECRET = "SECRET_ACAK_MILIK_SENDIRI";

      assert.throws(
        () => bacaKonfigurasi(false),
        (err: Error) => {
          assert.match(err.message, /SECRET_ACAK_MILIK_SENDIRI/);
          return true;
        }
      );
    } finally {
      if (prevNodeEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = prevNodeEnv;
      }
      if (prevSecret === undefined) {
        delete process.env.JWT_SECRET;
      } else {
        process.env.JWT_SECRET = prevSecret;
      }
    }
  });
});
