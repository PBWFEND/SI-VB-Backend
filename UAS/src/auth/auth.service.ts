
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../client.ts";
import { conflictError, unauthorizedError } from "../errors/app-error.ts";
import { env } from "../config/env.ts";
import type { DataRegistrasi, DataLogin } from "./validasi-auth.ts";

// Mendaftarkan pengguna baru
export const registrasi = async (data: DataRegistrasi) => {
  const penggunaSudahAda = await prisma.pengguna.findFirst({
    where: {
      OR: [
        { nim: data.nim },
        { email: data.email.toLowerCase() },
      ],
    },
  });

  if (penggunaSudahAda) {
    throw conflictError("NIM atau email sudah terdaftar");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const pengguna = await prisma.pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama.trim(),
      email: data.email.toLowerCase(),
      passwordHash,
      role: "mahasiswa",
    },
    select: {
      id: true,
      nim: true,
      nama: true,
      email: true,
      role: true,
    },
  });

  return pengguna;
};

// Login pengguna dan membuat token JWT
export const login = async (data: DataLogin) => {
  const pengguna = await prisma.pengguna.findUnique({
    where: {
      email: data.email.toLowerCase(),
    },
  });

  if (!pengguna) {
    throw unauthorizedError("Email atau password salah");
  }

  const passwordCocok = await bcrypt.compare(
    data.password,
    pengguna.passwordHash,
  );

  if (!passwordCocok) {
    throw unauthorizedError("Email atau password salah");
  }

  const token = jwt.sign(
    {
      sub: String(pengguna.id),
      role: pengguna.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return {
    token,
    pengguna: {
      id: pengguna.id,
      nim: pengguna.nim,
      nama: pengguna.nama,
      email: pengguna.email,
      role: pengguna.role,
    },
  };
};
