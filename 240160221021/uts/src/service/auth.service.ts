/**
 * Pertemuan 9 (UTS Laboratorium) - Service authentication.
 * Membuat dan memverifikasi hash password serta mengakses database.
 * Service tidak tahu kode status HTTP.
 */

import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { prisma } from "../../client.ts";

type DataRegister = {
  nama: string;
  email: string;
  password: string;
};

// Hanya field yang aman dikirim ke client. passwordHash tidak pernah masuk di sini.
type ProfilPublik = {
  id: number;
  nama: string;
  email: string;
  role: string;
  createdAt: Date;
};

const PANJANG_KEY = 64;

// scrypt berjalan asynchronous agar perhitungan berat tidak memblokir server
const hitungDerivedKey = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, PANJANG_KEY, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(Buffer.from(key));
    });
  });

// Format simpanan: scrypt$<salt-hex>$<derivedKey-hex>. Salt acak dibuat baru untuk setiap akun.
const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const derivedKey = await hitungDerivedKey(password, salt);
  return `scrypt$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
};

// Menghitung ulang derived key dengan salt tersimpan, lalu membandingkan dengan timingSafeEqual
const verifikasiPassword = async (password: string, storedHash: string) => {
  const [algorithm, saltHex, keyHex] = storedHash.split("$");
  if (algorithm !== "scrypt" || !saltHex || !keyHex) return false;

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(keyHex, "hex");
  const actualKey = await hitungDerivedKey(password, salt);
  // timingSafeEqual melempar error bila panjang berbeda, jadi panjang diperiksa lebih dulu
  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
};

// Hash pembanding untuk email yang tidak terdaftar, dibuat sekali lalu dipakai ulang
let hashPalsu: Promise<string> | undefined;
const ambilHashPalsu = () => (hashPalsu ??= hashPassword("password-palsu-tidak-dipakai"));

export const buatAkun = async ({ nama, email, password }: DataRegister): Promise<ProfilPublik> => {
  const passwordHash = await hashPassword(password);
  return prisma.pengguna.create({
    data: { nama, email, passwordHash },
    select: { id: true, nama: true, email: true, role: true, createdAt: true },
  });
};

// Mengembalikan profil bila email ditemukan dan password cocok, selain itu null
export const ambilProfil = async (id: number): Promise<ProfilPublik | null> => {
  return prisma.pengguna.findUnique({
    where: { id },
    select: { id: true, nama: true, email: true, role: true, createdAt: true },
  });
};

export const autentikasi = async (email: string, password: string): Promise<ProfilPublik | null> => {
  const pengguna = await prisma.pengguna.findUnique({ where: { email } });

  // Bila email tidak ada, hash pembanding tetap dihitung supaya waktu respons
  // tidak membedakan email terdaftar dan tidak terdaftar
  const hashTujuan = pengguna ? pengguna.passwordHash : await ambilHashPalsu();
  const cocok = await verifikasiPassword(password, hashTujuan);

  if (!pengguna || !cocok) return null;

  return {
    id: pengguna.id,
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
    createdAt: pengguna.createdAt,
  };
};