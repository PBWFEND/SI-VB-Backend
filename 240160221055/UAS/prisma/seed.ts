import "dotenv/config";
import prisma from "../client.js";
import { hashPassword } from "../src/services/auth.service.js";

async function main() {
  const defaultStaffPassword =
    process.env.SEED_STAFF_PASSWORD || "StaffPassword123!";
  const defaultUserPassword =
    process.env.SEED_USER_PASSWORD || "UserPassword123!";

  // 1. SEED DATA BUKU
  const bukuData = [
    { judul: "Laskar Pelangi", penulis: "Andrea Hirata", tahun: 2005, stok: 10 },
    { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, stok: 8 },
    { judul: "Laut Bercerita", penulis: "Leila S. Chudori", tahun: 2017, stok: 5 },
  ];

  const bukuTersimpan: Awaited<
    ReturnType<typeof prisma.buku.create>
  >[] = [];

  for (const buku of bukuData) {
    let dataBuku = await prisma.buku.findFirst({
      where: { judul: buku.judul },
    });

    if (!dataBuku) {
      dataBuku = await prisma.buku.create({ data: buku });
    }

    bukuTersimpan.push(dataBuku);
  }

  // 2. SEED DATA PENGGUNA (termasuk passwordHash dengan scrypt & 1 akun staf)
  const staffPasswordHash = await hashPassword(defaultStaffPassword);
  const userPasswordHash = await hashPassword(defaultUserPassword);

  const penggunaData = [
    {
      nama: "Petugas Perpustakaan",
      email: "staf@test.com",
      role: "staf",
      passwordHash: staffPasswordHash,
    },
    {
      nama: "Andi Saputra",
      email: "andi@email.com",
      role: "pengguna",
      passwordHash: userPasswordHash,
    },
    {
      nama: "Siti Rahma",
      email: "siti@email.com",
      role: "pengguna",
      passwordHash: userPasswordHash,
    },
    {
      nama: "Budi Santoso",
      email: "budi@email.com",
      role: "pengguna",
      passwordHash: userPasswordHash,
    },
  ];

  const penggunaTersimpan: Awaited<
    ReturnType<typeof prisma.pengguna.create>
  >[] = [];

  for (const pengguna of penggunaData) {
    const existing = await prisma.pengguna.findUnique({
      where: { email: pengguna.email },
    });

    let dataPengguna;
    if (!existing) {
      dataPengguna = await prisma.pengguna.create({ data: pengguna });
    } else if (!existing.passwordHash) {
      dataPengguna = await prisma.pengguna.update({
        where: { id: existing.id },
        data: { passwordHash: pengguna.passwordHash, role: pengguna.role },
      });
    } else {
      dataPengguna = existing;
    }

    penggunaTersimpan.push(dataPengguna);
  }

  // 3. SEED DATA PINJAMAN AKTIF
  const daftarPinjamanAktif = [
    {
      bukuId: bukuTersimpan[0]!.id,
      penggunaId: penggunaTersimpan[1]!.id, // Andi
    },
    {
      bukuId: bukuTersimpan[2]!.id,
      penggunaId: penggunaTersimpan[3]!.id, // Budi
    },
  ];

  for (const pinjaman of daftarPinjamanAktif) {
    await prisma.$transaction(async (tx) => {
      const pinjamanAda = await tx.pinjaman.findFirst({
        where: {
          bukuId: pinjaman.bukuId,
          penggunaId: pinjaman.penggunaId,
          tanggalKembali: null,
        },
      });

      if (!pinjamanAda) {
        const stokDiperbarui = await tx.buku.updateMany({
          where: { id: pinjaman.bukuId, stok: { gt: 0 } },
          data: { stok: { decrement: 1 } },
        });

        if (stokDiperbarui.count === 0) {
          throw new Error(`Stok buku ID ${pinjaman.bukuId} tidak tersedia.`);
        }

        await tx.pinjaman.create({
          data: {
            bukuId: pinjaman.bukuId,
            penggunaId: pinjaman.penggunaId,
          },
        });
      }
    });
  }

  // 4. SEED DATA PINJAMAN SELESAI
  const pinjamanSelesai = {
    bukuId: bukuTersimpan[1]!.id,
    penggunaId: penggunaTersimpan[2]!.id, // Siti
  };

  const pinjamanSelesaiAda = await prisma.pinjaman.findFirst({
    where: {
      bukuId: pinjamanSelesai.bukuId,
      penggunaId: pinjamanSelesai.penggunaId,
      tanggalKembali: { not: null },
    },
  });

  if (!pinjamanSelesaiAda) {
    await prisma.pinjaman.create({
      data: {
        bukuId: pinjamanSelesai.bukuId,
        penggunaId: pinjamanSelesai.penggunaId,
        tanggalPinjam: new Date("2025-01-10"),
        tanggalKembali: new Date("2025-01-15"),
      },
    });
  }

  console.log("=================================");
  console.log("SEED DATA BERHASIL!");
  console.log("3 data buku tersedia.");
  console.log("4 data pengguna tersedia (1 staf, 3 pengguna).");
  console.log("2 data peminjaman aktif.");
  console.log("1 data peminjaman selesai.");
  console.log("=================================");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
