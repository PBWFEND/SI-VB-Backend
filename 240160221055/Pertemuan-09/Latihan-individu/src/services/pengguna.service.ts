import prisma from "../../client.js";

export const penggunaPublicSelect = {
  id: true,
  nama: true,
  email: true,
  nim: true,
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

export const getPenggunaByNim = async (nim: string) => {
  return prisma.pengguna.findUnique({
    where: { nim },
    select: penggunaPublicSelect,
  });
};

export const getPenggunaAuthByEmail = async (email: string) => {
  return prisma.pengguna.findUnique({
    where: { email },
    select: {
      ...penggunaPublicSelect,
      passwordHash: true,
    },
  });
};

export const createPengguna = async (data: {
  nama: string;
  email: string;
  nim: string;
  passwordHash: string;
}) => {
  return prisma.pengguna.create({
    data,
    select: penggunaPublicSelect,
  });
};
