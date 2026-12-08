/**
 * Prisma client helper — singleton koneksi database.
 * 
 * Prasyarat:
 *   1. `npx prisma generate` sudah dijalankan
 *   2. File .env berisi DATABASE_URL (contoh: file:./prisma/dev.db)
 */

import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./prisma/generated/client.ts";

// 1. Setup Adapter
const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

// 2. Pola Singleton Global (Mencegah kebocoran koneksi saat hot-reload)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

// 3. Inisialisasi Client
const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export { prisma };