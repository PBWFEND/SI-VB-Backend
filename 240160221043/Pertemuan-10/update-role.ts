import { prisma } from "./client.ts";

const main = async () => {
  const pengguna = await prisma.pengguna.update({
    where: {
      email: "salwa.test@gmail.com",
    },
    data: {
      role: "staf",
    },
  });

  console.log("Role berhasil diubah:", {
    nama: pengguna.nama,
    email: pengguna.email,
    role: pengguna.role,
  });
};

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });