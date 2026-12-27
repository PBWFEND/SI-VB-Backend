import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../app.js";
import prisma from "../client.js";
import { hashPassword, verifyPassword } from "../src/utils/password.js";

let server: Server;
let baseUrl = "";

const TEST_USER = {
  nama: "Pengguna Uji",
  email: "uji.auth@example.com",
  nim: "240160229901",
  password: "PasswordAman123!",
};

const ALT_EMAIL = "uji.auth.dua@example.com";
const ALT_NIM = "240160229902";

const postJson = async (path: string, body: unknown) => {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as Record<string, unknown>;
  return { status: response.status, data };
};

const assertNoSensitiveFields = (obj: Record<string, unknown>) => {
  assert.equal("password" in obj, false, "Field password tidak boleh muncul");
  assert.equal(
    "passwordHash" in obj,
    false,
    "Field passwordHash tidak boleh muncul"
  );
  assert.equal("salt" in obj, false, "Field salt tidak boleh muncul");
};

describe("NIM unik, validasi format, salt/hash, dan login", () => {
  before(async () => {
    await prisma.pengguna.deleteMany({
      where: {
        OR: [
          { email: TEST_USER.email },
          { email: ALT_EMAIL },
          { nim: TEST_USER.nim },
          { nim: ALT_NIM },
        ],
      },
    });

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await prisma.pengguna.deleteMany({
      where: {
        OR: [
          { email: TEST_USER.email },
          { email: ALT_EMAIL },
          { nim: TEST_USER.nim },
          { nim: ALT_NIM },
        ],
      },
    });

    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await prisma.$disconnect();
  });

  it("menghasilkan salt unik berbeda untuk password yang sama", async () => {
    const hash1 = await hashPassword("RahasiaSama123!");
    const hash2 = await hashPassword("RahasiaSama123!");

    assert.notEqual(hash1, hash2);
    assert.equal(await verifyPassword("RahasiaSama123!", hash1), true);
    assert.equal(await verifyPassword("RahasiaSama123!", hash2), true);
    assert.equal(await verifyPassword("Salah123!", hash1), false);
  });

  it("mendaftarkan pengguna dengan NIM valid tanpa membocorkan hash", async () => {
    const res = await postJson("/pengguna", TEST_USER);

    assert.equal(res.status, 201);
    const pengguna = res.data.data as Record<string, unknown>;
    assert.equal(pengguna.email, TEST_USER.email);
    assert.equal(pengguna.nim, TEST_USER.nim);
    assertNoSensitiveFields(pengguna);
  });

  it("menolak duplikat NIM dan duplikat email dengan 409", async () => {
    const dupNim = await postJson("/pengguna", {
      ...TEST_USER,
      email: ALT_EMAIL,
    });
    assert.equal(dupNim.status, 409);
    assert.equal(dupNim.data.message, "NIM sudah terdaftar");

    const dupEmail = await postJson("/pengguna", {
      ...TEST_USER,
      nim: ALT_NIM,
    });
    assert.equal(dupEmail.status, 409);
    assert.equal(dupEmail.data.message, "Email sudah terdaftar");
  });

  it("menolak format NIM tidak valid dengan 400", async () => {
    const invalidNims = [
      "24016022ABCD",
      "24016-022105",
      "24016 022105",
      "1234567",
      "2401602210551234",
      "   ",
    ];

    for (const badNim of invalidNims) {
      const res = await postJson("/pengguna", {
        ...TEST_USER,
        email: ALT_EMAIL,
        nim: badNim,
      });
      assert.equal(res.status, 400, `NIM "${badNim}" seharusnya ditolak 400`);
    }
  });

  it("menolak tipe field NIM keliru dengan 400", async () => {
    const wrongTypes: unknown[] = [
      240160229902,
      true,
      null,
      ["240160229902"],
      { value: "240160229902" },
    ];

    for (const badNim of wrongTypes) {
      const res = await postJson("/pengguna", {
        ...TEST_USER,
        email: ALT_EMAIL,
        nim: badNim,
      });
      assert.equal(
        res.status,
        400,
        `Tipe NIM ${JSON.stringify(badNim)} seharusnya ditolak 400`
      );
    }
  });

  it("login benar mengembalikan 200 tanpa passwordHash atau salt", async () => {
    const res = await postJson("/pengguna/login", {
      email: "  UJI.AUTH@EXAMPLE.COM  ",
      password: TEST_USER.password,
    });

    assert.equal(res.status, 200);
    assert.equal(res.data.message, "Login berhasil");
    const pengguna = res.data.data as Record<string, unknown>;
    assert.equal(pengguna.email, TEST_USER.email);
    assert.equal(pengguna.nim, TEST_USER.nim);
    assertNoSensitiveFields(pengguna);
  });

  it("login salah mengembalikan 401 dengan pesan generik", async () => {
    const res = await postJson("/pengguna/login", {
      email: TEST_USER.email,
      password: "PasswordSalah999!",
    });

    assert.equal(res.status, 401);
    assert.equal(res.data.message, "Email atau password salah");
  });

  it("login email tidak terdaftar mengembalikan 401 dengan pesan generik yang sama", async () => {
    const res = await postJson("/pengguna/login", {
      email: "tidak.terdaftar@example.com",
      password: "PasswordApaSaja123!",
    });

    assert.equal(res.status, 401);
    assert.equal(res.data.message, "Email atau password salah");
  });

  it("login dengan tipe field keliru mengembalikan 400", async () => {
    const invalidPayloads: unknown[] = [
      { email: 12345, password: TEST_USER.password },
      { email: TEST_USER.email, password: 12345678 },
      { email: TEST_USER.email, password: true },
      { email: [TEST_USER.email], password: TEST_USER.password },
      { email: TEST_USER.email, password: { $ne: "" } },
      { email: null, password: TEST_USER.password },
      {},
      [],
    ];

    for (const payload of invalidPayloads) {
      const res = await postJson("/pengguna/login", payload);
      assert.equal(
        res.status,
        400,
        `Payload ${JSON.stringify(payload)} seharusnya ditolak 400`
      );
    }
  });

  it("GET /pengguna dan GET /pinjaman tidak membocorkan hash", async () => {
    const resPengguna = await fetch(`${baseUrl}/pengguna`);
    assert.equal(resPengguna.status, 200);
    const bodyPengguna = (await resPengguna.json()) as {
      data: Record<string, unknown>[];
    };
    assert.ok(bodyPengguna.data.length > 0);
    for (const p of bodyPengguna.data) {
      assertNoSensitiveFields(p);
      assert.equal(typeof p.nim, "string");
    }

    const resPinjaman = await fetch(`${baseUrl}/pinjaman`);
    assert.equal(resPinjaman.status, 200);
    const bodyPinjaman = (await resPinjaman.json()) as {
      data: { pengguna: Record<string, unknown> }[];
    };
    for (const item of bodyPinjaman.data) {
      assertNoSensitiveFields(item.pengguna);
      assert.equal(typeof item.pengguna.nim, "string");
    }
  });
});
