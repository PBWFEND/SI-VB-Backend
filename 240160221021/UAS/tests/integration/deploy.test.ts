// Pertemuan 15: endpoint /ready lewat HTTP
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { mulaiApp } from "../helpers.ts";

const api = await mulaiApp();
after(api.hentikan);

describe("GET /ready", () => {
  it("200 saat database bisa dibaca", async () => {
    const hasil = await api.kirim("GET", "/ready");
    assert.equal(hasil.status, 200);
    assert.equal(hasil.body.data.status, "siap");
    assert.equal(hasil.body.requestId, hasil.headers.get("x-request-id"));
  });
});
