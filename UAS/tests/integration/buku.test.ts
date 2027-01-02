import jwt from "jsonwebtoken";
import { env } from "../../src/config/env.ts";
import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { app } from "../../app.ts";
import { prisma } from "../../client.ts";

let server: ReturnType<typeof app.listen>;
let baseUrl: string;

const tokenAdmin = jwt.sign(
  { role: "admin" },
  env.JWT_SECRET,
  {
    subject: "1",
    expiresIn: "1h",
  },
);

const headersAdmin = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${tokenAdmin}`,
};

// Menjalankan server khusus untuk pengujian
before(async () => {
  server = app.listen(0);

  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });

  const alamat = server.address();

  if (!alamat || typeof alamat === "string") {
    throw new Error("Server pengujian gagal dijalankan");
  }

  baseUrl = `http://127.0.0.1:${alamat.port}`;
});

// Menutup server setelah seluruh pengujian selesai
after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  await prisma.$disconnect();
});

// Membersihkan database sebelum setiap pengujian
beforeEach(async () => {
  await prisma.buku.deleteMany();
});

// Pengujian GET /api/buku
test("GET /api/buku berhasil menampilkan daftar buku", async () => {
  const response = await fetch(`${baseUrl}/api/buku`);
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.success, true);
  assert.equal(hasil.data.total, 0);
  assert.deepEqual(hasil.data.data, []);
});

test("GET /api/buku menolak filter minStok yang tidak valid", async () => {
  const response = await fetch(`${baseUrl}/api/buku?minStok=abc`);
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

test("GET /api/buku menolak filter penulis kosong", async () => {
  const response = await fetch(`${baseUrl}/api/buku?penulis=`);
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

// Pengujian GET /api/buku/:id
test("GET /api/buku/:id berhasil menampilkan detail buku", async () => {
  const buku = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 10,
    },
  });

  const response = await fetch(`${baseUrl}/api/buku/${buku.id}`);
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.success, true);
  assert.equal(hasil.data.judul, "Laskar Pelangi");
});

test("GET /api/buku/:id menolak ID yang bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`);
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

test("GET /api/buku/:id mengembalikan 404 jika buku tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/999999`);
  const hasil = await response.json();

  assert.equal(response.status, 404);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "NOT_FOUND");
});

// Pengujian POST /api/buku
test("POST /api/buku berhasil menambahkan buku baru", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: headersAdmin,
    body: JSON.stringify({
      judul: "Bumi Manusia",
      penulis: "Pramoedya Ananta Toer",
      tahun: 1980,
      stok: 15,
    }),
  });

  const hasil = await response.json();

  assert.equal(response.status, 201);
  assert.equal(hasil.success, true);
  assert.equal(hasil.data.judul, "Bumi Manusia");
});

test("POST /api/buku menolak data buku yang tidak valid", async () => {
  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: headersAdmin, 
    body: JSON.stringify({
      judul: "AB",
      penulis: "Pramoedya",
      tahun: 1980,
      stok: 15,
    }),
  });

  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

test("POST /api/buku menolak buku duplikat", async () => {
  const dataBuku = {
    judul: "Laskar Pelangi",
    penulis: "Andrea Hirata",
    tahun: 2005,
    stok: 10,
  };

  await prisma.buku.create({ data: dataBuku });

  const response = await fetch(`${baseUrl}/api/buku`, {
    method: "POST",
    headers: headersAdmin,
    body: JSON.stringify(dataBuku),
  });

  const hasil = await response.json();

  assert.equal(response.status, 409);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "CONFLICT");
});

// Pengujian PATCH /api/buku/:id
test("PATCH /api/buku/:id berhasil mengubah data buku", async () => {
  const buku = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 10,
    },
  });

  const response = await fetch(`${baseUrl}/api/buku/${buku.id}`, {
    method: "PATCH",
    headers: headersAdmin,
    body: JSON.stringify({ stok: 25 }),
  });

  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.success, true);
  assert.equal(hasil.data.stok, 25);
});

test("PATCH /api/buku/:id menolak data perubahan tidak valid", async () => {
  const buku = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 10,
    },
  });

  const response = await fetch(`${baseUrl}/api/buku/${buku.id}`, {
    method: "PATCH",
    headers: headersAdmin,
    body: JSON.stringify({ tahun: 3000 }),
  });

  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

test("PATCH /api/buku/:id mengembalikan 404 jika buku tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/999999`, {
    method: "PATCH",
    headers: headersAdmin,
    body: JSON.stringify({ stok: 20 }),
  });

  const hasil = await response.json();

  assert.equal(response.status, 404);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "NOT_FOUND");
});

// Pengujian DELETE /api/buku/:id
test("DELETE /api/buku/:id berhasil menghapus buku", async () => {
  const buku = await prisma.buku.create({
    data: {
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      tahun: 2005,
      stok: 10,
    },
  });

  const response = await fetch(`${baseUrl}/api/buku/${buku.id}`);

  assert.equal(response.status, 200);

  const hasilHapus = await fetch(`${baseUrl}/api/buku/${buku.id}`, {
  method: "DELETE",
  headers: headersAdmin,
  });

  assert.equal(hasilHapus.status, 204);

  const bukuTerhapus = await prisma.buku.findUnique({
    where: { id: buku.id },
  });

  assert.equal(bukuTerhapus, null);
});

test("DELETE /api/buku/:id menolak ID yang bukan angka", async () => {
  const response = await fetch(`${baseUrl}/api/buku/abc`, {
    method: "DELETE",
    headers: headersAdmin,
  });

  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

test("DELETE /api/buku/:id mengembalikan 404 jika buku tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/api/buku/999999`, {
    method: "DELETE",
    headers: headersAdmin,
  });

  const hasil = await response.json();

  assert.equal(response.status, 404);
  assert.equal(hasil.success, false);
  assert.equal(hasil.code, "NOT_FOUND");
});

// Pengujian kontrak respons error
test("Respons error memiliki requestId yang sama dengan header", async () => {
  const response = await fetch(`${baseUrl}/api/buku?minStok=abc`);
  const hasil = await response.json();

  const requestId = response.headers.get("X-Request-Id");

  assert.equal(response.status, 400);
  assert.ok(requestId);
  assert.equal(hasil.requestId, requestId);
  assert.equal(hasil.code, "VALIDATION_ERROR");
});

// Pengujian deterministik respons API
test("GET /api/buku menghasilkan data yang konsisten", async () => {
  await prisma.buku.createMany({
    data: [
      {
        judul: "Bumi Manusia",
        penulis: "Pramoedya Ananta Toer",
        tahun: 1980,
        stok: 10,
      },
      {
        judul: "Laskar Pelangi",
        penulis: "Andrea Hirata",
        tahun: 2005,
        stok: 15,
      },
    ],
  });

  const responsePertama = await fetch(`${baseUrl}/api/buku`);
  const hasilPertama = await responsePertama.json();

  const responseKedua = await fetch(`${baseUrl}/api/buku`);
  const hasilKedua = await responseKedua.json();

  assert.deepEqual(hasilPertama, hasilKedua);
});