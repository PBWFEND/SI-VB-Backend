import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";

const projectRoot = process.cwd();
const prismaCli = path.join(projectRoot, "node_modules", "prisma", "build", "index.js");
const tsxCli = path.join(projectRoot, "node_modules", "tsx", "dist", "cli.mjs");

interface MigrationRow {
  migration_name: string;
  finished_at: string | null;
  rolled_back_at: string | null;
}

interface TableInfoRow {
  name: string;
  type: string;
  notnull: number;
  pk: number;
}

interface ForeignKeyRow {
  table: string;
  from: string;
  to: string;
  on_update: string;
  on_delete: string;
}

interface IndexListRow {
  name: string;
  unique: number;
}

interface CountRow {
  total: number;
}

describe("Verifikasi Migration dan Seed dari Database Kosong (Terisolasi)", () => {
  let tempDir = "";
  let tempDbPath = "";
  let tempDbUrl = "";

  const runWithTempDb = (script: string, args: string[]) => {
    execFileSync(process.execPath, [script, ...args], {
      cwd: projectRoot,
      env: {
        ...process.env,
        NODE_ENV: "test",
        DATABASE_URL: tempDbUrl,
      },
      stdio: "pipe",
      encoding: "utf8",
    });
  };

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "perpustakaan-uas-migrate-"));
    tempDbPath = path.join(tempDir, "isolated-migrate-seed.db");
    tempDbUrl = `file:${tempDbPath.replace(/\\/g, "/")}`;

    assert.ok(
      !tempDbUrl.toLowerCase().includes("dev.db") &&
        !tempDbUrl.toLowerCase().includes("test.db"),
      "Database uji migration wajib terpisah dari dev.db dan test.db"
    );
    assert.equal(fs.existsSync(tempDbPath), false, "Database awal harus kosong / belum ada");
  });

  after(() => {
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("1. prisma migrate deploy berhasil dijalankan dari database kosong dan mencatat riwayat migration", () => {
    runWithTempDb(prismaCli, ["migrate", "deploy", "--config", "./prisma7.config.ts"]);

    assert.equal(fs.existsSync(tempDbPath), true, "File database sementara harus tercipta");

    const db = new Database(tempDbPath, { readonly: true });
    try {
      const migrations = db
        .prepare(
          `SELECT migration_name, finished_at, rolled_back_at FROM "_prisma_migrations" ORDER BY started_at ASC`
        )
        .all() as MigrationRow[];

      assert.equal(migrations.length >= 1, true, "Minimal satu migration harus tercatat");
      const initMigration = migrations.find((m) =>
        m.migration_name.includes("20261128063209_init")
      );
      assert.ok(initMigration, "Migration 20261128063209_init harus diterapkan");
      assert.ok(initMigration.finished_at, "Migration harus selesai (finished_at tidak null)");
      assert.equal(initMigration.rolled_back_at, null, "Migration tidak boleh di-rollback");
    } finally {
      db.close();
    }
  });

  it("2. Struktur tabel, kolom, unique index, dan relasi foreign key sesuai schema Prisma", () => {
    const db = new Database(tempDbPath, { readonly: true });
    try {
      const tables = db
        .prepare(
          `SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('Buku', 'Pengguna', 'Pinjaman') ORDER BY name`
        )
        .all() as Array<{ name: string }>;

      assert.deepEqual(
        tables.map((t) => t.name),
        ["Buku", "Pengguna", "Pinjaman"]
      );

      const bukuCols = db.prepare(`PRAGMA table_info("Buku")`).all() as TableInfoRow[];
      assert.deepEqual(
        bukuCols.map((c) => c.name),
        ["id", "judul", "penulis", "tahun", "stok", "createdAt", "updatedAt"]
      );

      const penggunaCols = db.prepare(`PRAGMA table_info("Pengguna")`).all() as TableInfoRow[];
      assert.deepEqual(
        penggunaCols.map((c) => c.name),
        ["id", "nama", "email", "passwordHash", "role", "createdAt", "updatedAt"]
      );

      const penggunaIndexes = db
        .prepare(`PRAGMA index_list("Pengguna")`)
        .all() as IndexListRow[];
      assert.ok(
        penggunaIndexes.some((idx) => idx.name === "Pengguna_email_key" && idx.unique === 1),
        "Unique index Pengguna_email_key wajib ada"
      );

      const pinjamanCols = db.prepare(`PRAGMA table_info("Pinjaman")`).all() as TableInfoRow[];
      assert.deepEqual(
        pinjamanCols.map((c) => c.name),
        ["id", "bukuId", "penggunaId", "tanggalPinjam", "tanggalKembali"]
      );

      const pinjamanFks = db
        .prepare(`PRAGMA foreign_key_list("Pinjaman")`)
        .all() as ForeignKeyRow[];
      assert.equal(pinjamanFks.length, 2, "Pinjaman wajib memiliki 2 foreign key");

      const fkBuku = pinjamanFks.find((fk) => fk.from === "bukuId");
      assert.ok(fkBuku, "Foreign key bukuId wajib ada");
      assert.equal(fkBuku.table, "Buku");
      assert.equal(fkBuku.to, "id");
      assert.equal(fkBuku.on_delete, "RESTRICT");
      assert.equal(fkBuku.on_update, "CASCADE");

      const fkPengguna = pinjamanFks.find((fk) => fk.from === "penggunaId");
      assert.ok(fkPengguna, "Foreign key penggunaId wajib ada");
      assert.equal(fkPengguna.table, "Pengguna");
      assert.equal(fkPengguna.to, "id");
      assert.equal(fkPengguna.on_delete, "RESTRICT");
      assert.equal(fkPengguna.on_update, "CASCADE");
    } finally {
      db.close();
    }
  });

  it("3. Constraint foreign key dan unique email benar-benar ditegakkan SQLite", () => {
    const db = new Database(tempDbPath);
    try {
      db.pragma("foreign_keys = ON");

      assert.throws(() => {
        db.prepare(
          `INSERT INTO "Pinjaman" ("bukuId", "penggunaId") VALUES (9999, 9999)`
        ).run();
      }, /FOREIGN KEY constraint failed/i);

      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO "Pengguna" ("nama", "email", "role", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?)`
      ).run("Uji Unik", "unik@temp.test", "pengguna", now, now);

      assert.throws(() => {
        db.prepare(
          `INSERT INTO "Pengguna" ("nama", "email", "role", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?)`
        ).run("Uji Duplikat", "unik@temp.test", "pengguna", now, now);
      }, /UNIQUE constraint failed/i);

      db.prepare(`DELETE FROM "Pengguna" WHERE email = ?`).run("unik@temp.test");
    } finally {
      db.close();
    }
  });

  it("4. Seed berjalan pada database hasil migration dan idempoten saat dijalankan dua kali", () => {
    runWithTempDb(tsxCli, ["prisma/seed.ts"]);
    runWithTempDb(tsxCli, ["prisma/seed.ts"]);

    const db = new Database(tempDbPath, { readonly: true });
    try {
      const totalBuku = (db.prepare(`SELECT COUNT(*) AS total FROM "Buku"`).get() as CountRow)
        .total;
      const totalPengguna = (
        db.prepare(`SELECT COUNT(*) AS total FROM "Pengguna"`).get() as CountRow
      ).total;
      const totalPinjaman = (
        db.prepare(`SELECT COUNT(*) AS total FROM "Pinjaman"`).get() as CountRow
      ).total;
      const totalAktif = (
        db
          .prepare(`SELECT COUNT(*) AS total FROM "Pinjaman" WHERE "tanggalKembali" IS NULL`)
          .get() as CountRow
      ).total;
      const totalSelesai = (
        db
          .prepare(`SELECT COUNT(*) AS total FROM "Pinjaman" WHERE "tanggalKembali" IS NOT NULL`)
          .get() as CountRow
      ).total;

      assert.equal(totalBuku, 3, "Harus tepat 3 buku hasil seed (tidak terduplikasi)");
      assert.equal(totalPengguna, 4, "Harus tepat 4 pengguna (1 staf, 3 pengguna)");
      assert.equal(totalPinjaman, 3, "Harus tepat 3 transaksi pinjaman hasil seed");
      assert.equal(totalAktif, 2, "Harus tepat 2 pinjaman aktif");
      assert.equal(totalSelesai, 1, "Harus tepat 1 pinjaman selesai");

      const users = db
        .prepare(`SELECT email, role, passwordHash FROM "Pengguna"`)
        .all() as Array<{ email: string; role: string; passwordHash: string | null }>;

      const staff = users.find((u) => u.email === "staf@test.com");
      assert.ok(staff, "Akun staf@test.com wajib tersedia dari seed");
      assert.equal(staff.role, "staf");

      for (const user of users) {
        assert.ok(user.passwordHash, `passwordHash untuk ${user.email} tidak boleh kosong`);
        assert.match(
          user.passwordHash,
          /^[a-f0-9]{32}:[a-f0-9]{128}$/i,
          `passwordHash untuk ${user.email} harus berformat scrypt salt:derivedKey`
        );
      }

      const laskar = db
        .prepare(`SELECT stok FROM "Buku" WHERE judul = ?`)
        .get("Laskar Pelangi") as { stok: number };
      const bumi = db
        .prepare(`SELECT stok FROM "Buku" WHERE judul = ?`)
        .get("Bumi") as { stok: number };
      const laut = db
        .prepare(`SELECT stok FROM "Buku" WHERE judul = ?`)
        .get("Laut Bercerita") as { stok: number };

      assert.equal(laskar.stok, 9, "Stok awal 10 berkurang 1 karena 1 pinjaman aktif");
      assert.equal(bumi.stok, 8, "Stok 8 tetap utuh karena pinjaman sudah selesai");
      assert.equal(laut.stok, 4, "Stok awal 5 berkurang 1 karena 1 pinjaman aktif");
    } finally {
      db.close();
    }
  });
});
