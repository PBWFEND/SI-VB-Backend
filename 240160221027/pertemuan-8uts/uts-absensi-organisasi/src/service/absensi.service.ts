import { prisma } from "../../client.js";

export type StatusAbsensi = "HADIR" | "IZIN" | "SAKIT" | "ALPA";

export interface CreateAbsensiInput {
  namaAnggota: string;
  tanggal: string;
  status: StatusAbsensi;
  keterangan?: string | null;
}

export interface UpdateAbsensiInput {
  namaAnggota?: string;
  tanggal?: string;
  status?: StatusAbsensi;
  keterangan?: string | null;
}

export async function findAll(status?: StatusAbsensi) {
  return prisma.absensi.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ tanggal: "desc" }, { id: "desc" }]
  });
}

export async function findById(id: number) {
  return prisma.absensi.findUnique({ where: { id } });
}

export async function create(data: CreateAbsensiInput) {
  return prisma.absensi.create({ data });
}

export async function update(id: number, data: UpdateAbsensiInput) {
  const existing = await findById(id);
  if (!existing) return null;

  return prisma.absensi.update({
    where: { id },
    data
  });
}

export async function remove(id: number) {
  const existing = await findById(id);
  if (!existing) return false;

  await prisma.absensi.delete({ where: { id } });
  return true;
}
