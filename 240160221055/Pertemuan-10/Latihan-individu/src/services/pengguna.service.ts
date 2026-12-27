import prisma from "../../client.js";

export const penggunaPublicSelect = {
  id: true,
  nama: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const getAllPengguna = async () => {
  return prisma.pengguna.findMany({
    select: penggunaPublicSelect,
    orderBy: { id: "asc" },
  });
};

export const getPenggunaById = async (id: number) => {
  return prisma.pengguna.findUnique({
    where: { id },
    select: penggunaPublicSelect,
  });
};

export const getPenggunaByEmail = async (email: string) => {
  return prisma.pengguna.findUnique({
    where: { email },
    select: penggunaPublicSelect,
  });
};

export const createPengguna = async (data: {
  nama: string;
  email: string;
}) => {
  return prisma.pengguna.create({
    data,
    select: penggunaPublicSelect,
  });
};
