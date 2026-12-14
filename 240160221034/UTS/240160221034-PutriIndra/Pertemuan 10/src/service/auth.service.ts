import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../../client.ts";

function buatDerivedKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(key as Buffer);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derivedKey = await buatDerivedKey(password, salt);

  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifikasiPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [algoritma, saltHex, keyHex] = passwordHash.split("$");

  if (algoritma !== "scrypt" || !saltHex || !keyHex) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const keyTersimpan = Buffer.from(keyHex, "hex");
  const keyInput = await buatDerivedKey(password, salt);

  return (
    keyInput.length === keyTersimpan.length &&
    timingSafeEqual(keyInput, keyTersimpan)
  );
}

export async function cariPenggunaDenganEmail(email: string) {
  return prisma.pengguna.findUnique({
    where: { email },
  });
}

export async function buatPengguna(data: {
  nim: string;
  nama: string;
  email: string;
  password: string;
}) {
  const passwordHash = await hashPassword(data.password);

  return prisma.pengguna.create({
    data: {
      nim: data.nim,
      nama: data.nama,
      email: data.email,
      passwordHash,
    },
  });
}

export function buatAccessToken(pengguna: {
  id: number;
  email: string;
  role: string;
}): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET minimal harus 32 byte");
  }

  return jwt.sign(
    {
      email: pengguna.email,
      role: pengguna.role,
    },
    secret,
    {
      subject: String(pengguna.id),
      expiresIn: "15m",
    },
  );
}