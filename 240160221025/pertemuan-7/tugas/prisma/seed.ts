import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const dataBuku = [
  { judul: "Belajar Node.js", penulis: "Andi", tahun: 2020 },
  { judul: "JavaScript Dasar", penulis: "Budi", tahun: 2021 },
  { judul: "REST API", penulis: "Citra", tahun: 2022 },
  { judul: "Pemrograman TypeScript", penulis: "Dewi", tahun: 2023 },
  { judul: "Express.js Lanjut", penulis: "Eko", tahun: 2024 },
];

async function main() {
  console.log("🌱 Mulai seeding database...");

  // Bersihkan data lama agar seed idempotent
  await prisma.buku.deleteMany();
  console.log("🧹 Data lama dihapus.");

  // Insert data
  await prisma.buku.createMany({
    data: dataBuku,
  });

  const total = await prisma.buku.count();
  console.log(`✅ Seeding selesai. Total buku: ${total}`);
}

main()
  .catch((err) => {
    console.error("❌ Seeding gagal:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });