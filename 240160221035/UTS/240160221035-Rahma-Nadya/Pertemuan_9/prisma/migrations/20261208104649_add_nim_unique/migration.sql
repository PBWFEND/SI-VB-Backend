/*
  Warnings:

  - A unique constraint covering the columns `[nim]` on the table `pengguna` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "pengguna" ADD COLUMN "nim" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "pengguna_nim_key" ON "pengguna"("nim");
