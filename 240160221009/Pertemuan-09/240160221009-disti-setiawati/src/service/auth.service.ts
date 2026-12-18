
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.ts";

const scrypt = promisify(scryptCallback);

// Membuat password hash dengan salt acak
const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString("hex");

  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;

  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
};

// Memverifikasi password saat login
const verifyPassword = async (
  password: string,
  storedHash: string
): Promise<boolean> => {
  const [algorithm, salt, key] = storedHash.split("$");

  if (algorithm !== "scrypt" || !salt || !key) {
    return false;
  }

  const expectedKey = Buffer.from(key, "hex");

  if (expectedKey.length === 0) {
    return false;
  }

  const derivedKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;

  if (derivedKey.length !== expectedKey.length) {
    return false;
  }

  return timingSafeEqual(derivedKey, expectedKey);
};

// Mendaftarkan pengguna baru
export const registerUser = async (data: {
  nama: string;
  nim: string;
  email: string;
  password: string;
}) => {
  const passwordHash = await hashPassword(data.password);

  return await prisma.pengguna.create({
    data: {
      nama: data.nama,
      nim: data.nim,
      email: data.email,
      passwordHash,
    },
    select: {
      id: true,
      nama: true,
      nim: true,
      email: true,
      createdAt: true,
    },
  });
};

// Memverifikasi kredensial login
export const loginUser = async (email: string, password: string) => {
  const pengguna = await prisma.pengguna.findUnique({
    where: { email },
  });

  if (!pengguna) {
    return null;
  }

  const isPasswordValid = await verifyPassword(
    password,
    pengguna.passwordHash
  );

  if (!isPasswordValid) {
    return null;
  }

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    nim: pengguna.nim,
    email: pengguna.email,
    createdAt: pengguna.createdAt,
  };
};
