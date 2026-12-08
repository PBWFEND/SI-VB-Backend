import { prisma } from "../../client";

export interface BukuInput {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
}

export const bukuService = {
  async findAll(keyword?: string) {
    if (!keyword) {
      return prisma.buku.findMany({ orderBy: { id: "asc" } });
    }
    return prisma.buku.findMany({
      where: {
        OR: [
          { judul: { contains: keyword } },
          { penulis: { contains: keyword } },
        ],
      },
      orderBy: { id: "asc" },
    });
  },

  async findById(id: number) {
    return prisma.buku.findUnique({ where: { id } });
  },

  async create(data: BukuInput) {
    return prisma.buku.create({
      data: {
        judul: data.judul,
        penulis: data.penulis,
        tahun: data.tahun,
        stok: data.stok ?? 0,
      },
    });
  },

  async update(id: number, data: Partial<BukuInput>) {
    const existing = await prisma.buku.findUnique({ where: { id } });
    if (!existing) return null;

    return prisma.buku.update({
      where: { id },
      data,
    });
  },

  async remove(id: number) {
    const existing = await prisma.buku.findUnique({ where: { id } });
    if (!existing) return null;

    await prisma.buku.delete({ where: { id } });
    return existing;
  },
};