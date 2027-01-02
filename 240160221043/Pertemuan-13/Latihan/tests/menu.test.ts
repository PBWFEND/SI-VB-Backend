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

test("DELETE /menu/:id mengembalikan status 204", async () => {
  const menu = await prisma.menu.create({
    data: {
      nama: "Menu Test Delete",
      harga: 15000,
      kategori: "Makanan",
    },
  });

  const response = await fetch(`${baseUrl}/menu/${menu.id}`, {
    method: "DELETE",
  });

  assert.equal(response.status, 204);

  const deletedMenu = await prisma.menu.findUnique({
    where: { id: menu.id },
  });

  assert.equal(deletedMenu, null);
});

test("DELETE /menu/:id mengembalikan status 404 jika menu tidak ditemukan", async () => {
  const response = await fetch(`${baseUrl}/menu/999999`, {
    method: "DELETE",
  });

  assert.equal(response.status, 404);
});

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

test("POST /menu menolak nama menu lebih dari 100 karakter", async () => {
  const response = await fetch(`${baseUrl}/menu`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nama: "A".repeat(101),
      harga: 15000,
      kategori: "Makanan",
    }),
  });

  assert.equal(response.status, 400);
});