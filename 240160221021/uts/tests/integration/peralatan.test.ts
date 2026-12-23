// Pertemuan 13: test integrasi lewat HTTP ke app pada port sementara
import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { mulaiApp } from "../helpers.ts";

let api: Awaited<ReturnType<typeof mulaiApp>>;

before(async () => {
  api = await mulaiApp();
});
after(async () => {
  await api.hentikan();
});
beforeEach(async () => {
  await api.bersihkan();
});

const contoh = { nama: "Mikroskop", kode: "LAB-001", kondisi: "baik", jumlah: 5, merek: "Olympus" };
const buat = (data: object = contoh) => api.kirim("POST", "/peralatan", data, api.tokenStaf);
const ambil = (path: string) => api.kirim("GET", path, undefined, api.tokenStaf);

type Balasan = Awaited<ReturnType<typeof api.kirim>>;

// Kontrak error: status, success, code, dan requestId yang sama dengan header
const gagal = (balasan: Balasan, status: number, code: string) => {
  assert.equal(balasan.status, status);
  assert.equal(balasan.body.success, false);
  assert.equal(balasan.body.code, code);
  assert.equal(balasan.body.requestId, balasan.headers.get("x-request-id"));
};

describe("GET /health", () => {
  it("mengembalikan 200 dengan requestId yang sama dengan header", async () => {
    const balasan = await api.kirim("GET", "/health");
    assert.equal(balasan.status, 200);
    assert.match(balasan.headers.get("x-request-id") ?? "", /^[0-9a-f-]{36}$/);
    assert.equal(balasan.body.requestId, balasan.headers.get("x-request-id"));
  });
});

describe("GET /peralatan", () => {
  it("mengembalikan daftar kosong pada keadaan awal", async () => {
    const balasan = await ambil("/peralatan");
    assert.equal(balasan.status, 200);
    assert.deepEqual(balasan.body.data, { total: 0, data: [] });
  });

  it("menyaring nama tanpa membedakan huruf besar dan kecil", async () => {
    await buat();
    await buat({ nama: "Gelas Ukur", kode: "LAB-002", kondisi: "baik" });
    const balasan = await ambil("/peralatan?nama=MIKRO");
    assert.equal(balasan.body.data.total, 1);
    assert.equal(balasan.body.data.data[0].nama, "Mikroskop");
  });

  it("menolak minJumlah bukan bilangan dengan 400", async () => {
    gagal(await ambil("/peralatan?minJumlah=abc"), 400, "VALIDATION_ERROR");
  });

  it("menolak permintaan tanpa token dengan 401", async () => {
    gagal(await api.kirim("GET", "/peralatan"), 401, "UNAUTHORIZED");
  });
});

describe("GET /peralatan/:id", () => {
  it("mengembalikan detail peralatan", async () => {
    await buat();
    const balasan = await ambil("/peralatan/1");
    assert.equal(balasan.status, 200);
    assert.deepEqual(balasan.body.data, { id: 1, ...contoh });
  });

  it("mengembalikan 404 untuk id yang tidak ada", async () => {
    gagal(await ambil("/peralatan/999"), 404, "NOT_FOUND");
  });

  it("mengembalikan 400 untuk id bukan bilangan", async () => {
    gagal(await ambil("/peralatan/abc"), 400, "VALIDATION_ERROR");
  });
});

describe("POST /peralatan", () => {
  it("membuat peralatan dan mengembalikan 201", async () => {
    const balasan = await buat();
    assert.equal(balasan.status, 201);
    assert.equal(balasan.body.success, true);
    assert.deepEqual(balasan.body.data, { id: 1, ...contoh });
    assert.equal(balasan.body.requestId, balasan.headers.get("x-request-id"));
  });

  it("menolak data tidak valid dengan 400 dan details", async () => {
    const balasan = await buat({ ...contoh, nama: "" });
    gagal(balasan, 400, "VALIDATION_ERROR");
    assert.deepEqual(balasan.body.details, ["Field nama wajib diisi dengan teks"]);
  });

  it("menolak kode yang sama walau beda huruf dengan 409", async () => {
    await buat();
    gagal(await buat({ ...contoh, kode: "lab-001" }), 409, "CONFLICT");
  });

  it("menolak JSON rusak dengan 400", async () => {
    gagal(await api.kirim("POST", "/peralatan", "{rusak", api.tokenStaf), 400, "VALIDATION_ERROR");
  });

  it("menolak role mahasiswa dengan 403", async () => {
    gagal(await api.kirim("POST", "/peralatan", contoh, api.tokenMahasiswa), 403, "FORBIDDEN");
  });
});

describe("PATCH /peralatan/:id", () => {
  it("mengubah sebagian data", async () => {
    await buat();
    const balasan = await api.kirim("PATCH", "/peralatan/1", { kondisi: "rusak" }, api.tokenStaf);
    assert.equal(balasan.status, 200);
    assert.deepEqual(balasan.body.data, { id: 1, ...contoh, kondisi: "rusak" });
  });

  it("menolak body kosong dengan 400", async () => {
    await buat();
    gagal(await api.kirim("PATCH", "/peralatan/1", {}, api.tokenStaf), 400, "VALIDATION_ERROR");
  });
});

describe("DELETE /peralatan/:id", () => {
  it("menghapus peralatan dengan 204", async () => {
    await buat();
    const balasan = await api.kirim("DELETE", "/peralatan/1", undefined, api.tokenStaf);
    assert.equal(balasan.status, 204);
    gagal(await ambil("/peralatan/1"), 404, "NOT_FOUND");
  });

  it("mengembalikan 404 untuk id yang tidak ada", async () => {
    gagal(await api.kirim("DELETE", "/peralatan/999", undefined, api.tokenStaf), 404, "NOT_FOUND");
  });
});

describe("GET /tidak-ada", () => {
  it("mengembalikan 404 dengan bentuk error seragam", async () => {
    gagal(await api.kirim("GET", "/tidak-ada"), 404, "NOT_FOUND");
  });
});

describe("pengulangan", () => {
  it("menghasilkan data yang sama setelah database dikosongkan", async () => {
    const pertama = await buat();
    await api.bersihkan();
    const kedua = await buat();
    assert.equal(kedua.status, pertama.status);
    assert.deepEqual(kedua.body.data, pertama.body.data);
  });
});
