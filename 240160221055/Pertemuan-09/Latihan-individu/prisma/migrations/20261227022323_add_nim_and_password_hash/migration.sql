/*
  Warnings:

  - Added the required column `nim` and `passwordHash` to the `Pengguna` table.
  - Existing rows are backfilled with unique NIM values and a non-loginable
    `!uninitialized` marker until hashed passwords are set (e.g. via seed).

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Pengguna" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Pengguna" ("createdAt", "email", "id", "nama", "nim", "passwordHash", "updatedAt")
SELECT
    "createdAt",
    "email",
    "id",
    "nama",
    CASE
        WHEN "email" = 'andi@email.com' THEN '240160221001'
        WHEN "email" = 'siti@email.com' THEN '240160221002'
        WHEN "email" = 'budi@email.com' THEN '240160221003'
        WHEN "email" = 'rasya@example.com' THEN '240160221055'
        ELSE 'LEGACY' || printf('%06d', "id")
    END,
    '!uninitialized',
    "updatedAt"
FROM "Pengguna";
DROP TABLE "Pengguna";
ALTER TABLE "new_Pengguna" RENAME TO "Pengguna";
CREATE UNIQUE INDEX "Pengguna_email_key" ON "Pengguna"("email");
CREATE UNIQUE INDEX "Pengguna_nim_key" ON "Pengguna"("nim");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
