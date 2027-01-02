
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../client.ts";

const buatAdmin = async () => {
  const nim = process.env.ADMIN_NIM?.trim();
  const nama = process.env.ADMIN_NAMA?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  // Memastikan seluruh data admin tersedia
  if (!nim || !nama || !email || !password) {
    throw new Error("Konfigurasi ADMIN di file .env belum lengkap");
  }

  if (!/^\d{12}$/.test(nim)) {
    throw new Error("NIM admin harus terdiri dari 12 digit");
  }

  if (password.length < 12) {
    throw new Error("Password admin minimal 12 karakter");
  }

  // Mengenkripsi password sebelum disimpan
  const passwordHash = await bcrypt.hash(password, 12);

  // Memeriksa apakah NIM atau email sudah digunakan
  const penggunaAda = await prisma.pengguna.findFirst({
    where: {
      OR: [{ nim }, { email }],
    },
  });

  if (penggunaAda) {
    if (penggunaAda.nim !== nim || penggunaAda.email !== email) {
      throw new Error("NIM atau email admin bertabrakan dengan akun lain");
    }

    await prisma.pengguna.update({
      where: { id: penggunaAda.id },
      data: {
        nama,
        passwordHash,
        role: "admin",
      },
    });
  } else {
    await prisma.pengguna.create({
      data: {
        nim,
        nama,
        email,
        passwordHash,
        role: "admin",
      },
    });
  }

  console.log("Akun admin berhasil disiapkan.");
};

try {
  await buatAdmin();
} finally {
  await prisma.$disconnect();
}
