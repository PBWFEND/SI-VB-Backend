import { prisma } from "../../config/prisma.js";
import { HttpError } from "../../utils/http-error.js";

export const getAllAbsensi = () =>
  prisma.absensi.findMany({
    orderBy: { tanggal: "desc" },
    include: { pengguna: { select: { id: true, nama: true, email: true } } }
  });

export const getAbsensiById = async (id: number) => {
  const data = await prisma.absensi.findUnique({ where: { id } });
  if (!data) throw new HttpError(404, "NOT_FOUND", "Data absensi tidak ditemukan");
  return data;
};

export const createAbsensi = (data: {
  namaAnggota: string;
  tanggal: string;
  status: "HADIR" | "IZIN" | "SAKIT" | "ALPA";
  keterangan?: string;
}, penggunaId?: number) =>
  prisma.absensi.create({
    data: {
      namaAnggota: data.namaAnggota,
      tanggal: new Date(`${data.tanggal}T00:00:00.000Z`),
      status: data.status,
      keterangan: data.keterangan,
      penggunaId
    }
  });

export const updateAbsensi = async (id: number, data: {
  namaAnggota?: string;
  tanggal?: string;
  status?: "HADIR" | "IZIN" | "SAKIT" | "ALPA";
  keterangan?: string;
}) => {
  await getAbsensiById(id);
  return prisma.absensi.update({
    where: { id },
    data: {
      ...data,
      ...(data.tanggal ? { tanggal: new Date(`${data.tanggal}T00:00:00.000Z`) } : {})
    }
  });
};

export const deleteAbsensi = async (id: number) => {
  await getAbsensiById(id);
  await prisma.absensi.delete({ where: { id } });
};
