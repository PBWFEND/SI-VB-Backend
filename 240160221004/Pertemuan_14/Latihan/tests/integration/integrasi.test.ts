/**
 * Pertemuan 14 — Test integrasi.
 * Instruksi 3: memastikan server masih mengirim VALIDATION_ERROR meskipun
 * dokumen hanya mencantumkan INTERNAL. Ini membuktikan bahaya mengubah dokumen
 * tanpa menyesuaikan implementasi.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../../app.ts";
import type { AddressInfo } from "node:net";

const mulaiServer = (): Promise<{ url: string; tutup: () => Promise<void> }> => {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({
        url: `http://127.0.0.1:${port}`,
        tutup: () => new Promise((selesai) => server.close(() => selesai())),
      });
    });
  });
};

test("POST /api/buku tanpa judul tetap mengembalikan VALIDATION_ERROR di server (Instruksi 3)", async () => {
  const { url, tutup } = await mulaiServer();
  try {
    const response = await fetch(`${url}/api/buku`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ penulis: "Robert Martin" }),
    });
    assert.equal(response.status, 400);
    const body = await response.json() as { code: string };
    // Implementasi masih mengirim VALIDATION_ERROR
    assert.equal(body.code, "VALIDATION_ERROR");
  } finally {
    await tutup();
  }
});

test("GET /docs menampilkan endpoint DELETE (Instruksi 6)", async () => {
  const { url, tutup } = await mulaiServer();
  try {
    const response = await fetch(`${url}/docs`);
    const teks = await response.text();
    assert.match(teks, /DELETE \/api\/buku\/\{id\}/);
  } finally {
    await tutup();
  }
});