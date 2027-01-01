import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validasiDataBuku,
  validasiFilter,
} from "../../src/validation/buku.validation";
import { AppError } from "../../src/errors/app-error";

interface ErrorDetail {
  statusCode?: number;
  details?: unknown;
}

describe("validasiDataBuku", () => {
  it("menormalkan judul/penulis dan menerima stok 0", () => {
    const hasil = validasiDataBuku({
      judul: "  Clean Code  ",
      penulis: "  Robert C. Martin ",
      stok: 0,
    });

    assert.equal(hasil.judul, "Clean Code");
    assert.equal(hasil.penulis, "Robert C. Martin");
    assert.equal(hasil.stok, 0);
  });

  it("menolak judul kosong dan stok negatif dengan AppError", () => {
    assert.throws(
      () => validasiDataBuku({ judul: "  ", penulis: "", stok: -1 }),
      (err: unknown) => {
        if (!(err instanceof AppError)) return false;
        const appErr = err as AppError & ErrorDetail;
        assert.equal(appErr.statusCode, 400);
        assert.ok(Array.isArray(appErr.details) && appErr.details.length >= 2);
        return true;
      }
    );
  });

  it("menolak judul sepanjang 101 karakter dengan status 400", () => {
    const judulPanjang = "a".repeat(101);

    assert.throws(
      () =>
        validasiDataBuku({
          judul: judulPanjang,
          penulis: "Penulis Uji",
          stok: 1,
        }),
      (err: unknown) => {
        if (!(err instanceof AppError)) return false;
        const appErr = err as AppError & ErrorDetail;
        assert.equal(appErr.statusCode, 400);
        return true;
      }
    );
  });
});

describe("validasiFilter", () => {
  it("memfilter judul case-insensitive dan minStok valid", () => {
    const filterUpper = validasiFilter({ judul: "LASKAR", minStok: "5" });
    const filterLower = validasiFilter({ judul: "laskar", minStok: "5" });

    assert.equal(filterUpper.judul, "laskar");
    assert.equal(filterLower.judul, "laskar");
    assert.equal(filterUpper.judul, filterLower.judul);
    assert.equal(filterUpper.minStok, 5);
  });

  it("menolak minStok non-numerik", () => {
    assert.throws(
      () => validasiFilter({ minStok: "abc" }),
      (err: unknown) => {
        if (!(err instanceof AppError)) return false;
        const appErr = err as AppError & ErrorDetail;
        assert.equal(appErr.statusCode, 400);
        return true;
      }
    );
  });
});