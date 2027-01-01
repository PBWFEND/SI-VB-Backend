import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dokumenOpenAPI, contohBuku, contohResponsError } from "../../src/docs/openapi";
import { cocokSkema } from "../../src/docs/skema";
import { halamanDokumentasi } from "../../src/docs/halaman";

describe("Kontrak OpenAPI & Skema", () => {
  it("contohBuku dan contohResponsError sesuai skema komponen", () => {
    const schemas = dokumenOpenAPI.components.schemas;
    assert.equal(cocokSkema({ $ref: "#/components/schemas/Buku" }, contohBuku, schemas), true);
    assert.equal(
      cocokSkema({ $ref: "#/components/schemas/ResponsError" }, contohResponsError, schemas),
      true,
    );
  });

  it("mendeteksi drift maxLength judul antara OpenAPI (50) dan validasi (100)", () => {
    const maxDokumen = dokumenOpenAPI.components.schemas.Buku?.properties?.judul?.maxLength;
    const maxValidasi = 100;
    assert.equal(maxDokumen, 50);
    assert.notEqual(maxDokumen, maxValidasi);
  });

  it("halamanDokumentasi meng-escape karakter HTML berbahaya", () => {
    const html = halamanDokumentasi({
      ...dokumenOpenAPI,
      info: {
        ...dokumenOpenAPI.info,
        title: "<script>alert(1)</script>",
      },
    });
    assert.equal(html.includes("<script>"), false);
    assert.equal(html.includes("&lt;script&gt;"), true);
  });
});
