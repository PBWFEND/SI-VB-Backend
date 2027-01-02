
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

process.env.DATABASE_URL = "file:./prisma/test.db";
process.env.JWT_SECRET = "testing-secret-key-minimum-32-characters";

const { default: app } = await import("../app.ts");
const { prisma } = await import("../client.ts");

let baseUrl: string;
let server: ReturnType<typeof app.listen>;

before(async () => {
  server = app.listen(0);
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  await prisma.$disconnect();
});

// ======================================
// ENDPOINT 1: GET /menu/:id
// ======================================

// Kasus positif: menu ditemukan
test("GET /menu/:id berhasil mengambil detail menu", async () => {
  const menu = await prisma.menu.create({
    data: {
      nama: "Menu Detail Test",
      harga: 15000,
      kategori: "Makanan",
    },
  });

  const response = await fetch(`${baseUrl}/menu/${menu.id}`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data.nama, "Menu Detail Test");
});

// Kasus negatif 1: menu tidak ditemukan
test("GET /menu/:id mengembalikan 404 jika menu tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/menu/999999`);
  assert.equal(response.status, 404);
});

// Kasus negatif 2: ID tidak valid
test("GET /menu/:id mengembalikan 400 jika ID tidak valid", async () => {
  const response = await fetch(`${baseUrl}/menu/abc`);
  assert.equal(response.status, 400);
});

// ======================================
// ENDPOINT 2: POST /menu
// ======================================

// Kasus positif: menu berhasil ditambahkan
test("POST /menu berhasil menambahkan menu", async () => {
  const response = await fetch(`${baseUrl}/menu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nama: "Menu Baru Test",
      harga: 15000,
      kategori: "Makanan",
    }),
  });

  const data = await response.json();

  assert.equal(response.status, 201);
  assert.equal(data.data.nama, "Menu Baru Test");
});

// Kasus negatif 1: nama lebih dari 100 karakter
test("POST /menu menolak nama lebih dari 100 karakter", async () => {
  const response = await fetch(`${baseUrl}/menu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nama: "A".repeat(101),
      harga: 15000,
      kategori: "Makanan",
    }),
  });

  assert.equal(response.status, 400);
});

// Kasus negatif 2: harga tidak valid
test("POST /menu menolak harga nol", async () => {
  const response = await fetch(`${baseUrl}/menu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nama: "Menu Harga Test",
      harga: 0,
      kategori: "Makanan",
    }),
  });

  assert.equal(response.status, 400);
});

// ======================================
// ENDPOINT 3: DELETE /menu/:id
// ======================================

// Kasus positif: menu berhasil dihapus
test("DELETE /menu/:id berhasil menghapus menu", async () => {
  const menu = await prisma.menu.create({
    data: {
      nama: "Menu Hapus Test",
      harga: 12000,
      kategori: "Makanan",
    },
  });

  const response = await fetch(`${baseUrl}/menu/${menu.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);
});

// Kasus negatif 1: menu tidak ditemukan
test("DELETE /menu/:id mengembalikan 404 jika menu tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/menu/999999`, {
    method: "DELETE",
  });

  assert.equal(response.status, 404);
});

// Kasus negatif 2: ID tidak valid
test("DELETE /menu/:id mengembalikan 400 jika ID tidak valid", async () => {
  const response = await fetch(`${baseUrl}/menu/abc`, {
    method: "DELETE",
  });

  assert.equal(response.status, 400);
});

// ======================================
// PENGUJIAN KONTRAK RESPONSE
// ======================================

test("Response error memiliki kontrak kode NOT_FOUND", async () => {
  const response = await fetch(`${baseUrl}/menu/999999`);
  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.success, false);
  assert.equal(data.code, "NOT_FOUND");
  assert.equal(typeof data.message, "string");
});

// ======================================
// PENGUJIAN KONSISTENSI
// ======================================

test("GET /menu/:id memberikan hasil konsisten saat dipanggil berulang", async () => {
  const menu = await prisma.menu.create({
    data: {
      nama: "Menu Konsistensi Test",
      harga: 10000,
      kategori: "Makanan",
    },
  });

  const responsePertama = await fetch(`${baseUrl}/menu/${menu.id}`);
  const dataPertama = await responsePertama.json();

  const responseKedua = await fetch(`${baseUrl}/menu/${menu.id}`);
  const dataKedua = await responseKedua.json();

  assert.equal(responsePertama.status, responseKedua.status);
  assert.deepEqual(dataPertama, dataKedua);
});

// ======================================
// PENGUJIAN FILTER
// ======================================

test("GET /menu?nama tidak membedakan huruf besar dan kecil", async () => {
  await prisma.menu.create({
    data: {
      nama: "Seblak Original",
      harga: 14000,
      kategori: "Makanan",
    },
  });

  const response = await fetch(`${baseUrl}/menu?nama=SEBLAK`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.ok(
    data.some((item: { nama: string }) => item.nama === "Seblak Original"),
  );
});
