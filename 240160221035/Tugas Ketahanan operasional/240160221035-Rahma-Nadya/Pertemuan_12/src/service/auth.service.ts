import prisma from "../lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ||
  "15m") as jwt.SignOptions["expiresIn"];

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET belum diatur di file .env");
}

export const register = async (data: {
  nama: string;
  email: string;
  password: string;
}) => {
  const existingUser = await prisma.pengguna.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("EMAIL_SUDAH_TERDAFTAR");
  }

  const passwordHash = await bcrypt.hash(data.password, 10);

  return prisma.pengguna.create({
    data: {
      nama: data.nama,
      email: data.email,
      passwordHash,
    },
    select: {
      id: true,
      nama: true,
      email: true,
      role: true,
    },
  });
};

export const login = async (email: string, password: string) => {
  const user = await prisma.pengguna.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("EMAIL_ATAU_PASSWORD_SALAH");
  }

  const passwordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordValid) {
    throw new Error("EMAIL_ATAU_PASSWORD_SALAH");
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    user: {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    },
    token,
  };
};
