// Pertemuan 13: perlengkapan bersama test integrasi
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import Database from "better-sqlite3";

// Diatur SEBELUM app diimpor, supaya test tidak pernah menyentuh dev.db
const FILE_DB = `prisma/test-${process.pid}.db`;
Object.assign(process.env, {
  NODE_ENV: "test",
  LOG_LEVEL: "error",
  DATABASE_URL: `file:./${FILE_DB}`,
  JWT_SECRET: randomBytes(32).toString("hex"),
  RATE_LIMIT_MAX: "1000",
  RATE_LIMIT_TULIS_MAX: "1000",
  RATE_LIMIT_AUTH_MAX: "1000",
});

// Database test dibuat ulang dari file migration yang sama dengan database asli
const siapkanDatabase = () => {
  rmSync(FILE_DB, { force: true });
  const db = new Database(FILE_DB);
  for (const nama of readdirSync("prisma/migrations").filter((n) => /^\d/.test(n)).sort()) {
    db.exec(readFileSync(`prisma/migrations/${nama}/migration.sql`, "utf8"));
  }
  db.close();
};

export const mulaiApp = async () => {
  siapkanDatabase();
  const { app, prisma } = await import("../app.ts");
  const { buatToken } = await import("../src/service/token.service.ts");
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  // Mengosongkan data dan mengulang nomor id agar setiap test mulai dari nol
  const bersihkan = async () => {
    await prisma.peralatan.deleteMany();
    await prisma.pengguna.deleteMany();
    await prisma.$executeRaw`DELETE FROM sqlite_sequence`;
  };

  const hentikan = async () => {
    server.close();
    await prisma.$disconnect();
    rmSync(FILE_DB, { force: true });
  };

  const kirim = async (method: string, path: string, body?: unknown, token?: string) => {
    const respons = await fetch(baseUrl + path, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...(body !== undefined && { body: typeof body === "string" ? body : JSON.stringify(body) }),
    });
    const teks = await respons.text();
    return { status: respons.status, headers: respons.headers, body: teks ? JSON.parse(teks) : undefined };
  };

  return {
    kirim,
    bersihkan,
    hentikan,
    tokenStaf: buatToken({ sub: 1, role: "staf" }),
    tokenMahasiswa: buatToken({ sub: 2, role: "mahasiswa" }),
  };
};
