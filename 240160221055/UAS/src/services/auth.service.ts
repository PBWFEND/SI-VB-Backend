
import prisma from "../../client.js";
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const KEY_LENGTH = 64;

// ============================================================
// HASH PASSWORD menggunakan scrypt (PBKDF dengan salt acak).
// Salt 16 byte (hex 32 char) + derived key 64 byte (hex 128 char).
// Format output: "<salt>:<derived_key>"
// ============================================================
export const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString("hex");

  const derivedKey = (await scrypt(
    password,
    salt,
    KEY_LENGTH
  )) as Buffer;

  return `${salt}:${derivedKey.toString("hex")}`;
};

// ============================================================
// VERIFY PASSWORD menggunakan timingSafeEqual untuk mencegah
// timing attack saat membandingkan hash.
// ============================================================
export const verifyPassword = async (
  password: string,
  storedHash: string
) => {
  const parts = storedHash.split(":");

  if (parts.length !== 2) return false;

  const [salt, key] = parts;

  if (
    !salt ||
    !key ||
    !/^[a-f0-9]{32}$/i.test(salt) ||
    !/^[a-f0-9]{128}$/i.test(key)
  ) {
    return false;
  }

  const storedKey = Buffer.from(key, "hex");

  const derivedKey = (await scrypt(
    password,
    salt,
    KEY_LENGTH
  )) as Buffer;

  return timingSafeEqual(storedKey, derivedKey);
};

// ============================================================
// QUERY TERPARAMETERISASI — Prisma ORM menangani parameterisasi
// secara otomatis. Tidak ada string concatenation ke SQL.
// ============================================================

export const findUserByEmail = async (email: string) => {
  return prisma.pengguna.findUnique({
    where: { email },
  });
};

export const registerUser = async (data: {
  nama: string;
  email: string;
  passwordHash: string;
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
