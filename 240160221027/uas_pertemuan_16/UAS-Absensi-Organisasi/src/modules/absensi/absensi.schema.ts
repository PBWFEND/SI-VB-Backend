import { z } from "zod";

export const createAbsensiSchema = z.object({
  namaAnggota: z.string().trim().min(2).max(100),
  tanggal: z.string().date(),
  status: z.enum(["HADIR", "IZIN", "SAKIT", "ALPA"]),
  keterangan: z.string().trim().max(255).optional()
});

export const updateAbsensiSchema = createAbsensiSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "Minimal satu field harus diisi"
);
