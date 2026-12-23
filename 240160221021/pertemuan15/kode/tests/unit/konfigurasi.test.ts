// Pertemuan 15: validasi environment dan kesiapan, tanpa server
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../../src/config/baca.ts";
import { susunKesiapan } from "../../src/health/kesiapan.ts";

const dasar = { JWT_SECRET: "x".repeat(32) };
const masalah = (env: Record<string, string>) => {
  try {
    bacaKonfigurasi(env);
  } catch (galat) {
    if (galat instanceof KonfigurasiError) return galat.masalah.join("; ");
    throw galat;
  }
  return "";
};

describe("konfigurasi", () => {
  it("memakai nilai bawaan", () => {
    assert.equal(bacaKonfigurasi(dasar).port, 3008);
  });
  it("menolak PORT di luar rentang", () => {
    assert.match(masalah({ ...dasar, PORT: "70000" }), /PORT/);
  });
  it("mewajibkan DATABASE_URL di production", () => {
    assert.match(masalah({ ...dasar, NODE_ENV: "production" }), /DATABASE_URL/);
  });
  it("melaporkan semua masalah sekaligus", () => {
    const pesan = masalah({ NODE_ENV: "prod", PORT: "abc", LOG_LEVEL: "verbose" });
    for (const nama of ["NODE_ENV", "PORT", "LOG_LEVEL", "JWT_SECRET"]) assert.ok(pesan.includes(nama), nama);
  });
  it("menyamarkan akun pada URL database", () => {
    assert.equal(samarkanDatabaseUrl("postgres://admin:rahasia@db:5432/lab"), "postgres://***@db:5432/lab");
  });
});

describe("kesiapan", () => {
  it("siap jika database bisa dibaca", async () => {
    assert.equal((await susunKesiapan(async () => 1)).status, "siap");
  });
  it("belum jika database gagal", async () => {
    assert.equal((await susunKesiapan(async () => { throw new Error("mati"); })).status, "belum");
  });
});
