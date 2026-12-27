import type { Request, Response } from "express";
import * as bukuService from "../service/buku.service.ts";
import { validationError } from "../errors/app-error.ts";
import {
  ambilId,
  periksaBukuBaru,
  periksaPerubahanBuku,
  susunDataPatch,
  BATAS_PENULIS,
  BATAS_STOK,
} from "../utils/validasi-buku.ts";

// Mengirim response ketika proses berhasil
const kirimSukses = (
  response: Response,
  kode: number,
  pesan: string,
  data?: unknown
) => {
  return response.status(kode).json({
    success: true,
    message: pesan,
    ...(data !== undefined && { data }),
  });
};

/** GET /buku — daftar buku dengan filter query opsional. */
export const handlerDaftarBuku = async (request: Request, response: Response) => {
    const penulisRaw = request.query.penulis;
  const minStokRaw = request.query.minStok;

  // Validasi filter penulis
  if (
    penulisRaw !== undefined &&
    (
      typeof penulisRaw !== "string" ||
      penulisRaw.trim() === "" ||
      penulisRaw.trim().length > BATAS_PENULIS
    )
  ) {
    throw validationError(undefined, "Filter penulis tidak valid");
  }

  // Validasi filter minimal stok
  let minStokFilter: number | undefined;

  if (minStokRaw !== undefined) {
    if (
      typeof minStokRaw !== "string" ||
      minStokRaw.trim() === ""
    ) {
      throw validationError(undefined, "Filter minStok harus berupa angka");
    }

    const angkaStok = Number(minStokRaw);

    if (
  !Number.isInteger(angkaStok) ||
  angkaStok < 0 ||
  angkaStok > BATAS_STOK
  ) {
      throw validationError(
        undefined,
        "Filter minStok harus berupa bilangan bulat antara 0 sampai 1000000",
      );
    }
    minStokFilter = angkaStok;
  }

  const penulisFilter =
    typeof penulisRaw === "string" ? penulisRaw.trim() : undefined;

  const data = await bukuService.ambilDaftarBuku({
    ...(penulisFilter !== undefined && { penulis: penulisFilter }),
    ...(minStokFilter !== undefined && !Number.isNaN(minStokFilter) && { minStok: minStokFilter }),
  });

return kirimSukses(response, 200, "Daftar buku berhasil diambil", {
  total: data.length,
  data,
});
};

/** GET /buku/:id — detail satu buku; 404 bila tidak ditemukan. */
export const handlerDetailBuku = async (request: Request, response: Response) => {
  const id = ambilId(request.params.id);

  if (id === null) {
    throw validationError(undefined, "Parameter id harus berupa bilangan bulat");
  }

  const item = await bukuService.ambilBuku(id);
    return kirimSukses(response, 200, "Detail buku berhasil diambil", item);
};

/** POST /buku — menambahkan buku baru. */
export const handlerCreateBuku = async (request: Request, response: Response) => {
  const body = request.body;

if (
  body === null ||
  typeof body !== "object" ||
  Array.isArray(body)
) {
  throw validationError(undefined, "Body harus berupa objek JSON");
}

if (Object.keys(body).length === 0) {
  throw validationError(undefined, "Data buku belum diisi");
}

  const kesalahan = periksaBukuBaru(body);

  if (kesalahan.length > 0) {
  throw validationError(kesalahan, "Data buku tidak valid");
}

  const dataBuku = {
    judul: (body.judul as string).trim(),
    penulis: (body.penulis as string).trim(),
    tahun: body.tahun as number,
    ...(body.stok !== undefined && { stok: body.stok as number }),
  };

  const hasil = await bukuService.buatBuku(dataBuku);

  return kirimSukses(response, 201, "Buku berhasil ditambahkan", hasil);
};

/** PATCH /buku/:id — memperbarui sebagian data buku. */
export const handlerPatchBuku = async (request: Request, response: Response) => {
  const id = ambilId(request.params.id);

  if (id === null) {
    throw validationError(undefined, "Parameter id harus berupa bilangan bulat");
  }

  const body = request.body;

if (
  body === null ||
  typeof body !== "object" ||
  Array.isArray(body)
) {
  throw validationError(undefined, "Body harus berupa objek JSON");
}

if (Object.keys(body).length === 0) {
  throw validationError(undefined, "Data perubahan belum diisi");
}

  const kesalahan = periksaPerubahanBuku(body);

  if (kesalahan.length > 0) {
  throw validationError(kesalahan, "Data perubahan tidak valid");
  }

  const diperbarui = await bukuService.perbaruiBuku(
    id,
    susunDataPatch(body)
  );

  return kirimSukses(response, 200, "Buku berhasil diperbarui", diperbarui);
};

/** DELETE /buku/:id — menghapus data buku. */
export const handlerDeleteBuku = async (request: Request, response: Response) => {
  const id = ambilId(request.params.id);

  if (id === null) {
    throw validationError(undefined, "Parameter id harus berupa bilangan bulat");
  }

  await bukuService.hapusBuku(id);

  return response.status(204).send();
};