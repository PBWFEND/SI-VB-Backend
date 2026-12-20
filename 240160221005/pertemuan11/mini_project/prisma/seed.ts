import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const labCount = await prisma.laboratorium.count();
  if (labCount === 0) {
    await prisma.laboratorium.createMany({
      data: [
        { nama: 'Lab RPL', kapasitas: 40, lokasi: 'Gedung A', status: 'tersedia' },
        { nama: 'Lab Jaringan', kapasitas: 30, lokasi: 'Gedung B', status: 'tersedia' },
      ],
    });
  }

  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const passwordHash = await bcrypt.hash('password123', 10);
    await prisma.user.createMany({
      data: [
        { email: 'dosen@kampus.ac.id', name: 'Dosen Budi', password: passwordHash, role: 'DOSEN' },
        { email: 'mhs@kampus.ac.id', name: 'Mhs Cinta', password: passwordHash, role: 'MAHASISWA' },
      ],
    });
    console.log('Seed berhasil: Lab & User ditambahkan.');
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());