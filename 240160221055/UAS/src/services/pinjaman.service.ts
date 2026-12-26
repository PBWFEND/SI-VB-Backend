import prisma from "../../client.js";
import { conflict, notFound } from "../errors/app-error.js";

// ============================================================
// AUDIT SQL INJECTION — SEMUA QUERY TERPARAMETERISASI
//
// Semua operasi menggunakan Prisma transaction API dengan
// parameter terstruktur. Tidak ada $queryRaw/$executeRaw
// dengan string interpolasi.
// ============================================================

const relasiPinjaman = {
  buku: {
    select: {
      id: true,
      judul: true,
      penulis: true,
      tahun: true,
      stok: true,
    },
  },
  pengguna: {
    select: {
      id: true,
      nama: true,
      email: true,
    },
  },
};

export const getAllPinjaman = async (status?: string) => {
  const where =
    status === "aktif"
      ? { tanggalKembali: null }
      : status === "selesai"
        ? { tanggalKembali: { not: null } }
        : {};

  return prisma.pinjaman.findMany({
    where,
    include: relasiPinjaman,
    orderBy: { id: "asc" },
  });
};

export const getPinjamanById = async (id: number) => {
  return prisma.pinjaman.findUnique({
    where: { id },
    include: relasiPinjaman,
  });
};

export const createPinjaman = async (
  bukuId: number,
  penggunaId: number
) => {
  return prisma.$transaction(async (tx) => {
    const buku = await tx.buku.findUnique({
      where: { id: bukuId },
      select: { id: true },
    });

    if (!buku) {
      throw notFound("Buku tidak ditemukan", {
        resource: "buku",
        id: bukuId,
      });
    }

    const pengguna = await tx.pengguna.findUnique({
      where: { id: penggunaId },
      select: { id: true },
    });

    if (!pengguna) {
      throw notFound("Pengguna tidak ditemukan", {
        resource: "pengguna",
        id: penggunaId,
      });
    }

    // updateMany dengan where stok > 0 menjamin atomic check-and-decrement
    const hasilUpdate = await tx.buku.updateMany({
      where: {
        id: bukuId,
        stok: { gt: 0 },
      },
      data: {
        stok: { decrement: 1 },
      },
    });

    if (hasilUpdate.count === 0) {
      throw conflict("Stok buku habis", {
        resource: "buku",
        id: bukuId,
        reason: "out_of_stock",
      });
    }

    return tx.pinjaman.create({
      data: { bukuId, penggunaId },
      include: relasiPinjaman,
    });
  });
};

export const returnPinjaman = async (id: number) => {
  return prisma.$transaction(async (tx) => {
    const pinjaman = await tx.pinjaman.findUnique({
      where: { id },
      select: { id: true, bukuId: true },
    });

    if (!pinjaman) {
      throw notFound("Data pinjaman tidak ditemukan", {
        resource: "pinjaman",
        id,
      });
    }

    // updateMany dengan where tanggalKembali: null menjamin atomic return
    const hasilUpdate = await tx.pinjaman.updateMany({
      where: {
        id,
        tanggalKembali: null,
      },
      data: {
        tanggalKembali: new Date(),
      },
    });

    if (hasilUpdate.count === 0) {
      throw conflict("Buku sudah dikembalikan sebelumnya", {
        resource: "pinjaman",
        id,
        reason: "already_returned",
      });
    }

    await tx.buku.update({
      where: { id: pinjaman.bukuId },
      data: { stok: { increment: 1 } },
    });

    return tx.pinjaman.findUnique({
      where: { id },
      include: relasiPinjaman,
    });
  });
};
