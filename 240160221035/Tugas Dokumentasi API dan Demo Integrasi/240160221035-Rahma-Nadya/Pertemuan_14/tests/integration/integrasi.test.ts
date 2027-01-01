import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import app from "../../app";

describe("Integrasi Dokumentasi OpenAPI", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        if (addr && typeof addr === "object") {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("GET /openapi.json mengembalikan dokumen OpenAPI 3.1 dengan no-store", async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const json = (await res.json()) as { openapi?: string; paths?: Record<string, unknown> };
    assert.equal(json.openapi, "3.1.0");
    assert.ok(json.paths && "/api/buku" in json.paths);
  });

  it("GET /docs mengembalikan HTML dokumentasi dengan charset utf-8", async () => {
    const res = await fetch(`${baseUrl}/docs`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /text\/html/i);
    const html = await res.text();
    assert.match(html, /Bookspace API/);
  });
});
