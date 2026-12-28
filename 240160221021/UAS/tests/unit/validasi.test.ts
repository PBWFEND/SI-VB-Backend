// Pertemuan 13: test unit, tanpa server, database, atau jaringan
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "../../src/errors/app-error.ts";
import { bacaIdDariUrl, validasiDataPeralatan, validasiPerubahan } from "../../src/validation/peralatan.validation.ts";

const sah = { nama: "Mikroskop", kode: "lab-001", kondisi: "baik" };

// Memeriksa jenis error, status, kode, dan isi details sekaligus
const ditolak = (aksi: () => unknown, details?: string[]) =>
  assert.throws(aksi, (galat: unknown) => {
    assert.ok(galat instanceof AppError);
    assert.equal(galat.statusCode, 400);
    assert.equal(galat.code, "VALIDATION_ERROR");
    if (details) assert.deepEqual(galat.details, details);
    return true;
  });

describe("validasiDataPeralatan", () => {
  it("merapikan spasi dan menyimpan kode dengan huruf besar", () => {
    const hasil = validasiDataPeralatan({ ...sah, nama: "  Mikroskop  ", jumlah: 5 });
    assert.deepEqual(hasil, { nama: "Mikroskop", kode: "LAB-001", kondisi: "baik", jumlah: 5 });
  });

  it("menerima jumlah 1 sebagai batas bawah", () => {
    assert.equal(validasiDataPeralatan({ ...sah, jumlah: 1 }).jumlah, 1);
  });

  it("menolak jumlah 0", () => {
    ditolak(() => validasiDataPeralatan({ ...sah, jumlah: 0 }));
  });

  it("menolak nama sepanjang 101 karakter", () => {
    ditolak(() => validasiDataPeralatan({ ...sah, nama: "a".repeat(101) }), ["Field nama maksimal 100 karakter"]);
  });

  it("mengumpulkan beberapa kesalahan sekaligus", () => {
    ditolak(() => validasiDataPeralatan({ nama: "", kode: "LAB-001", kondisi: "hilang" }), [
      "Field nama wajib diisi dengan teks",
      "Field kondisi harus salah satu dari: baik, rusak, perbaikan",
    ]);
  });

  it("menolak field yang tidak dikenal", () => {
    ditolak(() => validasiDataPeralatan({ ...sah, id: 99 }), ["Field id tidak dikenal"]);
  });

  it("menolak body berupa array", () => {
    ditolak(() => validasiDataPeralatan([sah]), ["Body harus berupa object JSON"]);
  });
});

describe("validasiPerubahan", () => {
  it("menerima perubahan sebagian", () => {
    assert.deepEqual(validasiPerubahan({ kondisi: "rusak" }), { kondisi: "rusak" });
  });

  it("menolak body kosong", () => {
    ditolak(() => validasiPerubahan({}));
  });
});

describe("bacaIdDariUrl", () => {
  it("menerima bilangan bulat positif", () => {
    assert.equal(bacaIdDariUrl("7"), 7);
  });

  it("menolak teks, nol, dan bilangan terlalu besar", () => {
    for (const id of ["abc", "0", "99999999999999999999"]) ditolak(() => bacaIdDariUrl(id));
  });
});

describe("merek", () => {
  it("opsional dan spasinya dirapikan", () => {
    assert.equal(validasiDataPeralatan({ ...sah, merek: " Olympus " }).merek, "Olympus");
  });

  it("menolak merek lebih dari 50 karakter", () => {
    ditolak(() => validasiDataPeralatan({ ...sah, merek: "a".repeat(51) }), ["Field merek maksimal 50 karakter"]);
  });
});
