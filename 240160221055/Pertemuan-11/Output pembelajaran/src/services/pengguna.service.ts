import prisma from "../../client.js";

// Semua query menggunakan Prisma ORM — tidak ada raw SQL
export const getAllPengguna = async () => {
  return prisma.pengguna.findMany({
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { id: "asc" },
  });
};

export const getPenggunaByEmail = async (email: string) => {
  return prisma.pengguna.findUnique({
    where: { email },
  });
};

export const createPengguna = async (data: {
  nama: string;
  email: string;
}) => {
  return prisma.pengguna.create({
    data,
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
};
