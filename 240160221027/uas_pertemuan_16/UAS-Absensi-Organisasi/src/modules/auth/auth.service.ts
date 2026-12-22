import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/http-error.js";

export const register = async (input: { nama: string; email: string; password: string }) => {
  const existing = await prisma.pengguna.findUnique({ where: { email: input.email } });
  if (existing) throw new HttpError(409, "EMAIL_EXISTS", "Email sudah digunakan");

  const hashedPassword = await bcrypt.hash(input.password, 10);
  const user = await prisma.pengguna.create({
    data: { nama: input.nama, email: input.email, password: hashedPassword, role: "ANGGOTA" },
    select: { id: true, nama: true, email: true, role: true, createdAt: true }
  });
  return user;
};

export const login = async (input: { email: string; password: string }) => {
  const user = await prisma.pengguna.findUnique({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Email atau password salah");
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );

  return {
    token,
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role }
  };
};
