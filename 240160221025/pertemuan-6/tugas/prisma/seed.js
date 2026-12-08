// prisma/seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Mulai melakukan seeding data...');

  // Hapus semua data yang ada (opsional, agar tidak duplikat saat di-run berulang kali)
  await prisma.buku.deleteMany();

  // Data yang akan dimasukkan
  const dataBuku = [
    { judul: 'Belajar Node.js', penulis: 'Andi' },
    { judul: 'JavaScript Dasar', penulis: 'Budi' },
    { judul: 'REST API', penulis: 'Citra' },
    { judul: 'Pemrograman Prisma', penulis: 'Dewi' },
  ];

  // Masukkan data ke database
  for (const buku of dataBuku) {
    await prisma.buku.create({
      data: buku,
    });
  }

  console.log('Seeding selesai! 4 data buku berhasil ditambahkan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });