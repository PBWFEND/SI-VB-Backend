import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number
) => Promise<Buffer>;

const KEY_LENGTH = 64;

export interface RegisterInput {
  nama?: unknown;
  nim?: unknown;
  email?: unknown;
  password?: unknown;
}

export interface LoginInput {
  email?: unknown;
  password?: unknown;
}

export interface ValidatedRegister {
  nama: string;
  nim: string;
  email: string;
  password: string;
}

export interface ValidatedLogin {
  email: string;
  password: string;
}

export function validateRegister(
  body: RegisterInput
): { ok: true; data: ValidatedRegister } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  if (typeof body.nama !== "string" || body.nama.trim() === "") {
    errors.push("nama wajib string tidak kosong");
  }
  if (typeof body.nim !== "string" || !/^\d{8,12}$/.test(body.nim.trim())) {
    errors.push("nim wajib string angka 8-12 digit");
  }
  if (typeof body.email !== "string" || body.email.trim() === "") {
    errors.push("email wajib string tidak kosong");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    errors.push("format email tidak valid");
  }
  if (typeof body.password !== "string" || body.password.length < 8) {
    errors.push("password wajib string minimal 8 karakter");
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      nama: (body.nama as string).trim(),
      nim: (body.nim as string).trim(),
      email: (body.email as string).trim().toLowerCase(),
      password: body.password as string,
    },
  };
}

export function validateLogin(
  body: LoginInput
): { ok: true; data: ValidatedLogin } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  if (typeof body.email !== "string" || body.email.trim() === "") {
    errors.push("email wajib string tidak kosong");
  }
  if (typeof body.password !== "string" || body.password === "") {
    errors.push("password wajib string tidak kosong");
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      email: (body.email as string).trim().toLowerCase(),
      password: body.password as string,
    },
  };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const salt = Buffer.from(parts[1], "hex");
  const storedKey = Buffer.from(parts[2], "hex");
  const derivedKey = await scrypt(password, salt, storedKey.length);

  if (derivedKey.length !== storedKey.length) return false;
  return timingSafeEqual(derivedKey, storedKey);
}

export async function registerPengguna(data: ValidatedRegister) {
  const passwordHash = await hashPassword(data.password);
  return prisma.pengguna.create({
    data: {
      nama: data.nama,
      nim: data.nim,
      email: data.email,
      passwordHash,
    },
    select: { id: true, nama: true, nim: true, email: true, createdAt: true },
  });
}

export async function findPenggunaByEmail(email: string) {
  return prisma.pengguna.findUnique({ where: { email } });
}

export async function findPenggunaByNim(nim: string) {
  return prisma.pengguna.findUnique({ where: { nim } });
}

export async function loginPengguna(data: ValidatedLogin) {
  const pengguna = await findPenggunaByEmail(data.email);
  if (!pengguna) return null;

  const cocok = await verifyPassword(data.password, pengguna.passwordHash);
  if (!cocok) return null;

  return { id: pengguna.id, nama: pengguna.nama, nim: pengguna.nim, email: pengguna.email };
}