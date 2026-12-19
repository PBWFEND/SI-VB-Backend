import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const labCount = await prisma.laboratorium.count();
  if (labCount === 0) {
    await prisma.laboratorium.createMany({
      data: [
        { nama: 'Lab Rekayasa Perangkat Lunak', kapasitas: 40, lokasi: 'Gedung A Lantai 2', status: 'tersedia' },
        { nama: 'Lab Jaringan Komputer', kapasitas: 30, lokasi: 'Gedung B Lantai 1', status: 'tersedia' },
        { nama: 'Lab Multimedia', kapasitas: 25, lokasi: 'Gedung C Lantai 3', status: 'perbaikan' },
      ],
    });
  }

  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);
    await prisma.user.createMany({
      data: [
        { email: 'dosen@kampus.ac.id', name: 'Dosen Budi', password: passwordHash, role: 'DOSEN' },
        { email: 'mhs@kampus.ac.id', name: 'Mahasiswa Cinta', password: passwordHash, role: 'MAHASISWA' },
      ],
    });
    console.log('Seed berhasil: Lab & User ditambahkan.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());