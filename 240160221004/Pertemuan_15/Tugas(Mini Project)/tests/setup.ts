import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = "file:./test.db";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "15m";

const prisma = new PrismaClient();

async function seedTestData() {
  await prisma.pinjaman.deleteMany();
  await prisma.buku.deleteMany();
  await prisma.pengguna.deleteMany();

  const hash = await bcrypt.hash("rahasia123", 10);

  await prisma.pengguna.createMany({
    data: [
      { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      { nama: "User Test", email: "user@test.com", password: hash, role: "user" },
    ],
  });

  await prisma.buku.createMany({
    data: [
      { judul: "Buku Test A", penulis: "Penulis A", tahun: 2020, stok: 3 },
      { judul: "Buku Test B", penulis: "Penulis B", tahun: 2021, stok: 0 },
    ],
  });
}

function resetTestDatabase() {
  try {
    execSync("rm -f prisma/test.db prisma/test.db-journal", { stdio: "ignore" });
  } catch {
    execSync("del /f /q prisma\\test.db prisma\\test.db-journal", {
      stdio: "ignore",
      shell: "cmd.exe",
    });
  }
  execSync("npx prisma migrate deploy", {
    stdio: "ignore",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
}

beforeAll(async () => {
  resetTestDatabase();
  await seedTestData();
});

afterAll(async () => {
  await prisma.$disconnect();
});