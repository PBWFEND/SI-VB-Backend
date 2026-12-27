import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../app.js";
import prisma from "../client.js";
import { hashPassword } from "../src/services/auth.service.js";
import { signAccessToken, verifyAccessToken, TokenError } from "../src/utils/jwt.js";

let server: Server;
let baseUrl = "";

const TEST_PASSWORD = "PasswordUji123!";
const TEST_USERS = {
  anggota: {
    nama: "Uji Anggota",
    email: "uji.anggota@example.com",
    role: "anggota" as const,
  },
  admin: {
    nama: "Uji Admin",
    email: "uji.admin@example.com",
    role: "admin" as const,
  },
  staf: {
    nama: "Uji Staf",
    email: "uji.staf@example.com",
    role: "staf" as const,
  },
};

const tokens: Partial<Record<"anggota" | "admin" | "staf", string>> = {};

const requestJson = async (
  path: string,
  options?: { method?: string; body?: unknown; authorization?: string }
) => {
  const headers: Record<string, string> = {};

  if (options?.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options?.authorization !== undefined) {
    headers.Authorization = options.authorization;
  }

  const init: RequestInit = {
    method: options?.method ?? "GET",
    headers,
  };

  if (options?.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${baseUrl}${path}`, init);
  const data = (await response.json()) as Record<string, unknown>;
  return { status: response.status, data };
};

describe("RBAC role staf, JWT, dan verifikasi klaim exp", () => {
  before(async () => {
    const emails = Object.values(TEST_USERS).map((u) => u.email);
    await prisma.pengguna.deleteMany({
      where: { email: { in: emails } },
    });

    for (const user of Object.values(TEST_USERS)) {
      const passwordHash = await hashPassword(TEST_PASSWORD);
      await prisma.pengguna.create({
        data: {
          nama: user.nama,
          email: user.email,
          role: user.role,
          passwordHash,
        },
      });
    }

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    const emails = Object.values(TEST_USERS).map((u) => u.email);
    await prisma.pengguna.deleteMany({
      where: { email: { in: emails } },
    });

    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await prisma.$disconnect();
  });

  it("login berhasil untuk anggota, admin, dan staf mengembalikan token JWT dengan expiresIn 900 detik", async () => {
    for (const key of ["anggota", "admin", "staf"] as const) {
      const user = TEST_USERS[key];
      const res = await requestJson("/auth/login", {
        method: "POST",
        body: { email: user.email, password: TEST_PASSWORD },
      });

      assert.equal(res.status, 200);
      assert.equal(res.data.message, "Login berhasil");
      assert.equal(typeof res.data.token, "string");
      assert.equal(res.data.expiresIn, 900);

      const data = res.data.data as Record<string, unknown>;
      assert.equal(data.email, user.email);
      assert.equal(data.role, user.role);
      assert.equal("passwordHash" in data, false);

      const token = res.data.token as string;
      const payload = verifyAccessToken(token);
      assert.equal(payload.email, user.email);
      assert.equal(payload.role, user.role);
      assert.equal(payload.exp - payload.iat, 900);

      tokens[key] = token;
    }
  });

  it("login gagal mengembalikan 401 untuk password salah dan email tidak terdaftar", async () => {
    const wrongPassword = await requestJson("/auth/login", {
      method: "POST",
      body: { email: TEST_USERS.staf.email, password: "SalahPassword!" },
    });
    assert.equal(wrongPassword.status, 401);
    assert.equal(wrongPassword.data.message, "Email atau password salah");

    const unknownEmail = await requestJson("/auth/login", {
      method: "POST",
      body: { email: "tidak.ada@example.com", password: TEST_PASSWORD },
    });
    assert.equal(unknownEmail.status, 401);
    assert.equal(unknownEmail.data.message, "Email atau password salah");
  });

  it("akses GET /staf/ringkasan tanpa token atau format Authorization salah ditolak 401", async () => {
    const noHeader = await requestJson("/staf/ringkasan");
    assert.equal(noHeader.status, 401);
    assert.equal(noHeader.data.message, "Token autentikasi wajib disertakan");

    const nonBearer = await requestJson("/staf/ringkasan", {
      authorization: `Basic ${tokens.staf}`,
    });
    assert.equal(nonBearer.status, 401);
    assert.equal(
      nonBearer.data.message,
      "Format header Authorization harus Bearer <token>"
    );

    const emptyBearer = await requestJson("/staf/ringkasan", {
      authorization: "Bearer ",
    });
    assert.equal(emptyBearer.status, 401);
  });

  it("akses GET /staf/ringkasan dengan token rusak, signature palsu, atau payload diubah ditolak 401", async () => {
    const validStafToken = tokens.staf!;
    const [headerPart, payloadPart, signaturePart] = validStafToken.split(".");

    // Modifikasi payload (misal ubah role anggota -> staf tanpa signature ulang)
    const anggotaParts = tokens.anggota!.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({
        sub: 999,
        email: TEST_USERS.anggota.email,
        role: "staf",
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 900,
      })
    )
      .toString("base64")
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replaceAll("=", "");

    const invalidTokens = [
      "token-acak-tanpa-titik",
      "a.b.c",
      `${headerPart}.${payloadPart}.signaturesalah`,
      `${anggotaParts[0]}.${forgedPayload}.${anggotaParts[2]}`,
      `${headerPart}.###.${signaturePart}`,
    ];

    for (const badToken of invalidTokens) {
      const res = await requestJson("/staf/ringkasan", {
        authorization: `Bearer ${badToken}`,
      });
      assert.equal(res.status, 401, `Token "${badToken}" harus ditolak 401`);
      assert.equal(res.data.message, "Token tidak valid atau rusak");
    }
  });

  it("akses GET /staf/ringkasan dengan token kedaluwarsa (exp lewat) ditolak 401", async () => {
    const { token: expiredToken } = signAccessToken(
      {
        sub: 1,
        email: TEST_USERS.staf.email,
        role: "staf",
      },
      { expiresInSeconds: -10 }
    );

    assert.throws(
      () => verifyAccessToken(expiredToken),
      (error: unknown) =>
        error instanceof TokenError && error.code === "TOKEN_EXPIRED"
    );

    const res = await requestJson("/staf/ringkasan", {
      authorization: `Bearer ${expiredToken}`,
    });
    assert.equal(res.status, 401);
    assert.equal(res.data.message, "Token sudah kedaluwarsa");
  });

  it("akses GET /staf/ringkasan dengan role anggota dan admin ditolak 403", async () => {
    const resAnggota = await requestJson("/staf/ringkasan", {
      authorization: `Bearer ${tokens.anggota}`,
    });
    assert.equal(resAnggota.status, 403);
    assert.equal(resAnggota.data.message, "Akses ditolak: role tidak sesuai");

    const resAdmin = await requestJson("/staf/ringkasan", {
      authorization: `Bearer ${tokens.admin}`,
    });
    assert.equal(resAdmin.status, 403);
    assert.equal(resAdmin.data.message, "Akses ditolak: role tidak sesuai");
  });

  it("akses GET /staf/ringkasan dengan role staf berhasil 200 dan menampilkan ringkasan", async () => {
    const res = await requestJson("/staf/ringkasan", {
      authorization: `Bearer ${tokens.staf}`,
    });

    assert.equal(res.status, 200);
    assert.equal(
      res.data.message,
      "Ringkasan operasional staf berhasil diambil"
    );

    const data = res.data.data as Record<string, unknown>;
    assert.equal(typeof data.totalBuku, "number");
    assert.equal(typeof data.totalPengguna, "number");
    assert.equal(typeof data.pinjamanAktif, "number");
    assert.equal(typeof data.pinjamanSelesai, "number");
    assert.equal(Array.isArray(data.stokMenipis), true);

    const diaksesOleh = data.diaksesOleh as Record<string, unknown>;
    assert.equal(diaksesOleh.email, TEST_USERS.staf.email);
    assert.equal(diaksesOleh.role, "staf");
  });

  it("registrasi publik tidak mengizinkan eskalasi role lewat body", async () => {
    const tempEmail = "uji.eskalasi@example.com";
    await prisma.pengguna.deleteMany({ where: { email: tempEmail } });

    try {
      const res = await requestJson("/auth/register", {
        method: "POST",
        body: {
          nama: "Coba Eskalasi",
          email: tempEmail,
          password: TEST_PASSWORD,
          role: "staf",
        },
      });

      assert.equal(res.status, 201);
      const data = res.data.data as Record<string, unknown>;
      assert.equal(data.role, "anggota");
      assert.equal("passwordHash" in data, false);
    } finally {
      await prisma.pengguna.deleteMany({ where: { email: tempEmail } });
    }
  });
});
