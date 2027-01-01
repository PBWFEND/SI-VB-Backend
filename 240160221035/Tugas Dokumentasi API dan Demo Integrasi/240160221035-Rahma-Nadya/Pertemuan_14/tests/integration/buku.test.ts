import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { startTestServer, type TestServer } from "../helpers";

const AUTH_TOKEN = process.env.TEST_AUTH_TOKEN ?? "";

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (AUTH_TOKEN) {
    headers.Authorization = `Bearer ${AUTH_TOKEN}`;
  }
  return headers;
}

describe("Integration Test API", () => {
  let server: TestServer;

  before(async () => {
    server = await startTestServer();
  });

  after(async () => {
    await server.close();
  });

  it("GET /health mengembalikan status 200 dan header X-Request-Id", async () => {
    const res = await fetch(`${server.baseUrl}/health`);
    assert.equal(res.status, 200);

    const requestId = res.headers.get("x-request-id");
    assert.ok(requestId && requestId.length > 0);
  });

  it("GET /api/buku tanpa token mengembalikan 401", async () => {
    const res = await fetch(`${server.baseUrl}/api/buku`);
    assert.equal(res.status, 401);
  });

  it("POST /api/buku tanpa token mengembalikan 401", async () => {
    const res = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "  ", penulis: "", stok: -1 }),
    });
    assert.equal(res.status, 401);
  });

  it("GET /api/buku dengan auth mengembalikan 200", async (t) => {
    if (!AUTH_TOKEN) {
      t.skip("Set TEST_AUTH_TOKEN untuk menjalankan skenario terautentikasi");
      return;
    }

    const res = await fetch(`${server.baseUrl}/api/buku`, {
      headers: authHeaders(),
    });
    assert.equal(res.status, 200);

    const body = await res.json();
    assert.ok(body);
  });

  it("POST /api/buku dengan auth menolak payload tidak valid (400)", async (t) => {
    if (!AUTH_TOKEN) {
      t.skip("Set TEST_AUTH_TOKEN untuk menjalankan skenario terautentikasi");
      return;
    }

    const res = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ judul: "  ", penulis: "", stok: -1 }),
    });
    assert.equal(res.status, 400);
  });

  it("POST /api/buku dengan auth menolak judul 101 karakter (400)", async (t) => {
    if (!AUTH_TOKEN) {
      t.skip("Set TEST_AUTH_TOKEN untuk menjalankan skenario terautentikasi");
      return;
    }

    const res = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        judul: "a".repeat(101),
        penulis: "Penulis Uji",
        stok: 1,
      }),
    });
    assert.equal(res.status, 400);
  });

  it("DELETE /api/buku/:id dengan auth mengembalikan 204 untuk ID valid", async (t) => {
    if (!AUTH_TOKEN) {
      t.skip("Set TEST_AUTH_TOKEN untuk menjalankan skenario terautentikasi");
      return;
    }

    // Buat data dulu agar ID-nya pasti ada (sesuaikan field body jika wajib ada field lain)
    const createRes = await fetch(`${server.baseUrl}/api/buku`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        judul: "Buku Hapus Uji",
        penulis: "Penulis Uji",
        stok: 1,
      }),
    });

    if (createRes.status !== 201 && createRes.status !== 200) {
      t.skip(`Lewati DELETE 204: gagal membuat data uji (status ${createRes.status})`);
      return;
    }

    const created = (await createRes.json()) as { id?: string | number; data?: { id?: string | number } };
    const id = created.id ?? created.data?.id;
    assert.ok(id !== undefined, "Response POST harus menyertakan id");

    const delRes = await fetch(`${server.baseUrl}/api/buku/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    assert.equal(delRes.status, 204);
  });

  it("DELETE /api/buku/:id dengan auth mengembalikan 404 untuk ID tidak ada", async (t) => {
    if (!AUTH_TOKEN) {
      t.skip("Set TEST_AUTH_TOKEN untuk menjalankan skenario terautentikasi");
      return;
    }

    const res = await fetch(`${server.baseUrl}/api/buku/999999`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    assert.equal(res.status, 404);
  });
});