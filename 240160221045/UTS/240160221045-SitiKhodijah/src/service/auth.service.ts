
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { prisma } from "../../client.js";

const scrypt = promisify(scryptCallback);

async function buatHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;

  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

async function verifikasiPassword(
  password: string,
  storedHash: string
) {
  const [algorithm, salt, key] = storedHash.split("$");

  if (algorithm !== "scrypt" || !salt || !key) {
    return false;
  }

  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  const originalKey = Buffer.from(key, "hex");

  return (
    originalKey.length === derivedKey.length &&
    timingSafeEqual(originalKey, derivedKey)
  );
}

// Membuat akun baru dengan role default mahasiswa
export async function buatAkun(data: {
  nama: string;
  nim: string;
  email: string;
  password: string;
}) {
  const passwordHash = await buatHash(data.password);

  return prisma.pengguna.create({
    data: {
      nama: data.nama,
      nim: data.nim,
      email: data.email,
      passwordHash,
      // Role tidak diambil dari input pengguna.
      // Database otomatis memberikan role mahasiswa.
    },
    select: {
      id: true,
      nama: true,
      nim: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
}

// Memeriksa email dan password saat login
export async function autentikasi(data: {
  email: string;
  password: string;
}) {
  const pengguna = await prisma.pengguna.findUnique({
    where: { email: data.email },
  });

  if (!pengguna) return null;

  const cocok = await verifikasiPassword(
    data.password,
    pengguna.passwordHash
  );

  if (!cocok) return null;

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    nim: pengguna.nim,
    email: pengguna.email,
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
}
