
import test from "node:test";
import assert from "node:assert/strict";

import {
  ambilId,
  periksaBukuBaru,
  periksaPerubahanBuku,
  susunDataPatch,
} from "../../src/utils/validasi-buku.ts";

// Menguji fungsi ambilId
test("ambilId menerima ID berupa angka positif", () => {
  assert.equal(ambilId("10"), 10);
});

test("ambilId menolak ID yang tidak valid", () => {
  assert.equal(ambilId("abc"), null);
  assert.equal(ambilId("0"), null);
  assert.equal(ambilId("-1"), null);
});

// Menguji validasi buku baru
test("periksaBukuBaru menerima data buku yang valid", () => {
  const data = {
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    tahun: 2005,
    stok: 10,
  };

  assert.deepEqual(periksaBukuBaru(data), []);
});

test("periksaBukuBaru menolak judul yang terlalu pendek", () => {
  const data = {
    judul: "AB",
    penulis: "Andrea Hirata",
    tahun: 2005,
  };

  assert.ok(periksaBukuBaru(data).length > 0);
});

test("periksaBukuBaru menolak stok negatif", () => {
  const data = {
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    tahun: 2005,
    stok: -5,
  };

  assert.ok(periksaBukuBaru(data).length > 0);
});

// Menguji validasi perubahan buku
test("periksaPerubahanBuku menerima perubahan yang valid", () => {
  assert.deepEqual(
    periksaPerubahanBuku({ stok: 20 }),
    []
  );
});

test("periksaPerubahanBuku menolak tahun yang tidak valid", () => {
  assert.ok(
    periksaPerubahanBuku({ tahun: 3000 }).length > 0
  );
});

// Menguji penyusunan data PATCH
test("susunDataPatch hanya mengambil field yang sesuai", () => {
  const hasil = susunDataPatch({
    judul: "  Buku Baru  ",
    stok: 15,
    fieldTidakDikenal: "abaikan",
  });

  assert.deepEqual(hasil, {
    judul: "Buku Baru",
    stok: 15,
  });
});
