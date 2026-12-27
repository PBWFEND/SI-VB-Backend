/**
 * Pertemuan 14 — Test unit dokumen OpenAPI.
 * Instruksi 1: memeriksa field `penerbit` pada skema `BukuBaru` dan `Buku`.
 * Instruksi 3: memeriksa enum `ResponsError.code` hanya `INTERNAL`.
 * Instruksi 4: memeriksa `maxLength` judul menjadi 50.
 * Instruksi 6: memeriksa endpoint DELETE terdokumentasi.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

const skema = dokumenOpenAPI.components.schemas;

test("BukuBaru menerima field opsional penerbit", () => {
  const contoh = { judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall" };
  const cocok = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contoh, skema);
  assert.equal(cocok, true);
});

test("BukuBaru menolak judul lebih dari 50 karakter (Instruksi 4)", () => {
  const contoh = { judul: "a".repeat(51), penulis: "Robert Martin" };
  const cocok = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contoh, skema);
  assert.equal(cocok, false);
});

test("ResponsError hanya menerima code INTERNAL (Instruksi 3)", () => {
  const errorValid = {
    success: false,
    code: "INTERNAL",
    message: "Data tidak valid",
    requestId: "8f14e45f-ea0a-4c1b-9d5e-6f0a1b2c3d4e",
  };
  assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, errorValid, skema), true);

  const errorLama = { ...errorValid, code: "VALIDATION_ERROR" };
  assert.equal(cocokSkema({ $ref: "#/components/schemas/ResponsError" }, errorLama, skema), false);
});

test("Dokumen memiliki endpoint DELETE /api/buku/{id} (Instruksi 6)", () => {
  const operasi = dokumenOpenAPI.paths["/api/buku/{id}"]?.delete;
  assert.ok(operasi, "Operasi DELETE harus ada pada dokumen");
  assert.ok(operasi.responses["204"], "Response 204 harus ada");
  assert.ok(operasi.responses["404"], "Response 404 harus ada");
});