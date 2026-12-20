import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../client';

export const api = request(app);

export const SEEDED_DOSEN = { email: 'dosen@kampus.ac.id', password: 'password123' };
export const SEEDED_MHS = { email: 'mhs@kampus.ac.id', password: 'password123' };

export const uniqueEmail = (prefix = 'test') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@kampus.ac.id`;

export const ensureSeeded = async () => {
  const dosen = await prisma.user.findUnique({ where: { email: SEEDED_DOSEN.email } });
  if (!dosen) {
    const hash = await bcrypt.hash(SEEDED_DOSEN.password, 10);
    await prisma.user.create({
      data: { email: SEEDED_DOSEN.email, password: hash, name: 'Dosen Budi', role: 'DOSEN' },
    });
  }
  const mhs = await prisma.user.findUnique({ where: { email: SEEDED_MHS.email } });
  if (!mhs) {
    const hash = await bcrypt.hash(SEEDED_MHS.password, 10);
    await prisma.user.create({
      data: { email: SEEDED_MHS.email, password: hash, name: 'Mhs Cinta', role: 'MAHASISWA' },
    });
  }
};

export const cleanupTestData = async () => {
  await prisma.user.deleteMany({
    where: {
      AND: [
        { email: { endsWith: '@kampus.ac.id' } },
        { email: { notIn: [SEEDED_DOSEN.email, SEEDED_MHS.email] } },
      ],
    },
  });
  await prisma.laboratorium.deleteMany({
    where: { nama: { startsWith: 'Lab Test' } },
  });
};