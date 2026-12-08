import { PrismaClient } from "../prisma/generated/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Memulai proses seeding data buku...");

  // Hapus data lama (opsional, agar idempotent)
  await prisma.buku.deleteMany();

  const dataBuku = [
    { judul: "Belajar Node.js", penulis: "Andi", tahun: 2020, stok: 5 },
    { judul: "JavaScript Dasar", penulis: "Budi", tahun: 2021, stok: 10 },
    { judul: "REST API Design", penulis: "Citra", tahun: 2022, stok: 3 },
    { judul: "Pemrograman TypeScript", penulis: "Dewi", tahun: 2023, stok: 7 },
  ];

  await prisma.buku.createMany({ data: dataBuku });
  
  const total = await prisma.buku.count();
  console.log(`✅ Seeding selesai. Total buku di database: ${total}`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding gagal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });