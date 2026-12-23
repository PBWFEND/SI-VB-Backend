// Pertemuan 14: dokumen diperiksa konsisten dengan dirinya sendiri
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dokumenOpenAPI } from "../../src/docs/openapi.ts";
import { cocokSkema } from "../../src/docs/skema.ts";

const { schemas } = dokumenOpenAPI.components;
const operasi = Object.values(dokumenOpenAPI.paths).flatMap((p) => Object.values(p));
const cocok = (nama: string, nilai: unknown) => cocokSkema(schemas[nama], nilai, schemas);

describe("dokumen OpenAPI", () => {
  it("setiap contoh memenuhi skemanya", () => {
    for (const [nama, skema] of Object.entries(schemas)) {
      if (skema.example) assert.equal(cocok(nama, skema.example), true, nama);
    }
  });

  it("setiap rujukan $ref mengarah ke skema yang ada", () => {
    for (const [, nama] of JSON.stringify(dokumenOpenAPI).matchAll(/"#\/components\/schemas\/(\w+)"/g)) {
      assert.ok(schemas[nama], nama);
    }
  });

  it("setiap operasi punya tags, summary, operationId unik, dan responses", () => {
    for (const o of operasi) {
      assert.ok(o.tags.length && o.summary && Object.keys(o.responses).length, o.operationId);
    }
    assert.equal(new Set(operasi.map((o) => o.operationId)).size, operasi.length);
  });

  it("menolak nilai di luar batas skema", () => {
    const alat = schemas.Peralatan.example;
    assert.equal(cocok("Peralatan", { ...alat, jumlah: 0 }), false);
    assert.equal(cocok("Peralatan", { ...alat, kondisi: "hilang" }), false);
    assert.equal(cocok("Peralatan", { ...alat, nama: "a".repeat(101) }), false);
    assert.equal(cocok("PeralatanBaru", { ...schemas.PeralatanBaru.example, id: 9 }), false);
    assert.equal(cocok("PerubahanPeralatan", {}), false);
  });
});
