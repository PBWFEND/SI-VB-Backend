
import { prisma } from "../../client.ts";
import { notFoundError, conflictError } from "../errors/app-error.ts";

type DataBuku = {
  judul: string;
  penulis: string;
  tahun: number;
  stok?: number;
};

type PerbaruiBuku = Partial<DataBuku>;

// Menambahkan buku baru
export const buatBuku = async (data: DataBuku) => {
  const bukuSudahAda = await prisma.buku.findFirst({
    where: {
      judul: data.judul,
      penulis: data.penulis,
    },
  });

  if (bukuSudahAda) {
    throw conflictError(
      "Buku dengan judul dan penulis tersebut sudah ada",
    );
  }

  return prisma.buku.create({
    data: {
      judul: data.judul,
      penulis: data.penulis,
      tahun: data.tahun,
      ...(data.stok !== undefined && { stok: data.stok }),
    },
  });
};

// Mengambil daftar buku dengan filter opsional
export const ambilDaftarBuku = async (filter?: {
  penulis?: string;
  minStok?: number;
}) => {
  return prisma.buku.findMany({
    where: {
      ...(filter?.penulis !== undefined && {
        penulis: filter.penulis,
      }),
      ...(filter?.minStok !== undefined && {
        stok: { gte: filter.minStok },
      }),
    },
    orderBy: { judul: "asc" },
  });
};

// Mengambil detail buku berdasarkan ID
export const ambilBuku = async (id: number) => {
  const buku = await prisma.buku.findUnique({
    where: { id },
  });

  if (!buku) {
    throw notFoundError("Buku tidak ditemukan");
  }

  return buku;
};

// Memperbarui data buku
export const perbaruiBuku = async (
  id: number,
  data: PerbaruiBuku,
) => {
  return prisma.buku.update({
    where: { id },
    data,
  });
};

// Menghapus buku berdasarkan ID
export const hapusBuku = async (id: number) => {
  return prisma.buku.delete({
    where: { id },
  });
};
