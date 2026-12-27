import prisma from "../../client.js";

// ============================================================
// AUDIT SQL INJECTION — SEMUA QUERY MENGGUNAKAN PRISMA ORM
//
// Prisma menggunakan prepared statements secara internal.
// Tidak ada $queryRaw atau $executeRaw dengan string interpolasi
// di service ini. Setiap filter diteruskan sebagai parameter
// terstruktur, bukan string SQL yang digabungkan.
// ============================================================

export const getAllBuku = async (query: {
  judul?: string;
  penulis?: string;
  stok?: string;
}) => {
  // Filter dibangun sebagai objek — bukan string SQL
  const where: {
    judul?: { contains: string };
    penulis?: { contains: string };
    stok?: { gt: number } | number;
  } = {};

  if (query.judul) {
    where.judul = {
      contains: query.judul, // Prisma parameterisasi nilai ini (case-insensitive di SQLite LIKE)
    };
  }

  if (query.penulis) {
    where.penulis = {
      contains: query.penulis, // Prisma parameterisasi nilai ini
    };
  }

  if (query.stok === "tersedia") {
    where.stok = { gt: 0 };
  } else if (query.stok === "habis") {
    where.stok = 0;
  }

  return prisma.buku.findMany({
    where,
    orderBy: { id: "asc" },
  });
};

export const getBukuById = async (id: number) => {
  return prisma.buku.findUnique({
    where: { id },
  });
};

export const createBuku = async (data: {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
  penerbit?: string | null;
}) => {
  return prisma.buku.create({
    data,
  });
};

export const updateBuku = async (
  id: number,
  data: {
    judul?: string;
    penulis?: string;
    tahun?: number;
    stok?: number;
    penerbit?: string | null;
  }
) => {
  return prisma.buku.update({
    where: { id },
    data,
  });
};

export const deleteBuku = async (id: number) => {
  return prisma.buku.delete({
    where: { id },
  });
};
