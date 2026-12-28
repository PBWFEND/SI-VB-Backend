import { prisma } from "./client.ts";

const [email, role] = process.argv.slice(2);

if (!email || (role !== "staf" && role !== "mahasiswa")) {
  console.log("Pakai: node --experimental-strip-types set-role.ts <email> <staf|mahasiswa>");
  process.exitCode = 1;
} else {
  const hasil = await prisma.pengguna.updateMany({ where: { email: email.toLowerCase() }, data: { role } });
  console.log(hasil.count === 1 ? `Role ${email} sekarang ${role}. Login ulang.` : "Email tidak ditemukan");
}

await prisma.$disconnect();
