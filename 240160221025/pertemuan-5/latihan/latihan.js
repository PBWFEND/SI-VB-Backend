/**
 * Pertemuan 5 — latihan desain RESTful API
 * Tujuan: menerapkan resource, filter query, status code, dan response JSON.
 * Jalankan: node latihan.js
 *
 * Endpoint:
 *   GET    /mahasiswa                → 200 (daftar, bisa filter ?prodi= & ?angkatan=)
 *   GET    /mahasiswa/:nim           → 200 / 404
 *   POST   /mahasiswa                → 201 / 400
 *   PATCH  /mahasiswa/:nim           → 200 / 400 / 404
 *   DELETE /mahasiswa/:nim           → 204 / 404
 */

import express from "express";

const app = express();
app.disable("x-powered-by");
app.use(express.json());

const mahasiswa = [
  { nim: "F1D022001", nama: "Jhon Doe", prodi: "Sistem Informasi", angkatan: 2024 },
  { nim: "F1D022002", nama: "Ani Lestari", prodi: "Sistem Informasi", angkatan: 2023 },
];

/* ============================================================
 * 1) MIDDLEWARE LOGGER — mencatat method & URL setiap request
 * ============================================================ */
app.use((request, response, next) => {
  const waktu = new Date().toISOString();
  console.log(`[${waktu}] ${request.method} ${request.originalUrl}`);
  next();
});

/* Helper response */
const responseData = (response, statusCode, message, data) =>
  response.status(statusCode).json({ success: true, message, data });

const responseError = (response, statusCode, message, details = undefined) =>
  response.status(statusCode).json({
    success: false,
    message,
    ...(details && { details }),
  });

/* ============================================================
 * 2) GET /mahasiswa — daftar + filter ?prodi= & ?angkatan=
 * ============================================================ */
app.get("/mahasiswa", (request, response) => {
  const { prodi, angkatan } = request.query;
  const data = mahasiswa.filter((item) => {
    const cocokProdi =
      prodi === undefined ||
      item.prodi.toLowerCase() === String(prodi).toLowerCase();
    const cocokAngkatan =
      angkatan === undefined || item.angkatan === Number(angkatan);
    return cocokProdi && cocokAngkatan;
  });

  return responseData(response, 200, "Data mahasiswa berhasil diambil", {
    total: data.length,
    data,
  });
});

/* ============================================================
 * 3) GET /mahasiswa/:nim — detail, 404 jika tidak ditemukan
 * ============================================================ */
app.get("/mahasiswa/:nim", (request, response) => {
  const item = mahasiswa.find(({ nim }) => nim === request.params.nim);
  if (!item) {
    return responseError(response, 404, "Mahasiswa tidak ditemukan");
  }
  return responseData(response, 200, "Detail mahasiswa berhasil diambil", item);
});

/* ============================================================
 * 4) Validasi payload untuk POST & PATCH
 * ============================================================ */
const validateMahasiswa = (payload, partial = false) => {
  const errors = [];
  const requiredFields = ["nim", "nama", "prodi", "angkatan"];

  if (!partial) {
    for (const field of requiredFields) {
      if (payload[field] === undefined || payload[field] === "") {
        errors.push(`Field ${field} wajib diisi`);
      }
    }
  }

  if (payload.nim !== undefined) {
    if (typeof payload.nim !== "string" || !/^F1D\d{6}$/.test(payload.nim)) {
      errors.push("nim harus berupa string berformat F1Dxxxxxx (contoh: F1D022001)");
    }
  }
  if (payload.nama !== undefined) {
    if (typeof payload.nama !== "string" || payload.nama.trim().length < 3) {
      errors.push("nama harus berupa string minimal 3 karakter");
    }
  }
  if (payload.prodi !== undefined) {
    if (typeof payload.prodi !== "string" || payload.prodi.trim() === "") {
      errors.push("prodi harus berupa string tidak kosong");
    }
  }
  if (payload.angkatan !== undefined) {
    if (
      !Number.isInteger(payload.angkatan) ||
      payload.angkatan < 1900 ||
      payload.angkatan > new Date().getFullYear() + 1
    ) {
      errors.push("angkatan tidak valid (bilangan bulat tahun yang wajar)");
    }
  }

  return errors;
};

/* ============================================================
 * 5) POST /mahasiswa — tambah data, 201 / 400
 * ============================================================ */
app.post("/mahasiswa", (request, response) => {
  const errors = validateMahasiswa(request.body);
  if (errors.length > 0) {
    return responseError(response, 400, "Data mahasiswa tidak valid", errors);
  }

  const sudahAda = mahasiswa.some((item) => item.nim === request.body.nim);
  if (sudahAda) {
    return responseError(response, 400, "NIM sudah terdaftar");
  }

  const baru = {
    nim: request.body.nim,
    nama: request.body.nama,
    prodi: request.body.prodi,
    angkatan: request.body.angkatan,
  };
  mahasiswa.push(baru);
  return responseData(response, 201, "Mahasiswa berhasil ditambahkan", baru);
});

/* ============================================================
 * 6) PATCH /mahasiswa/:nim — ubah sebagian, 200 / 400 / 404
 * ============================================================ */
app.patch("/mahasiswa/:nim", (request, response) => {
  const item = mahasiswa.find(({ nim }) => nim === request.params.nim);
  if (!item) {
    return responseError(response, 404, "Mahasiswa tidak ditemukan");
  }

  const errors = validateMahasiswa(request.body, true);
  if (errors.length > 0) {
    return responseError(response, 400, "Data perubahan tidak valid", errors);
  }

  // NIM tidak boleh diubah lewat PATCH (identitas unik)
  if (request.body.nim !== undefined && request.body.nim !== item.nim) {
    return responseError(response, 400, "NIM tidak boleh diubah");
  }

  // Cegah field tak dikenal
  const allowed = ["nama", "prodi", "angkatan"];
  for (const key of Object.keys(request.body)) {
    if (key !== "nim" && !allowed.includes(key)) {
      return responseError(response, 400, `Field tidak dikenal: ${key}`);
    }
  }

  const patchData = {};
  for (const key of allowed) {
    if (request.body[key] !== undefined) patchData[key] = request.body[key];
  }

  Object.assign(item, patchData);
  return responseData(response, 200, "Mahasiswa berhasil diperbarui", item);
});

/* ============================================================
 * 7) DELETE /mahasiswa/:nim — 204 / 404
 * ============================================================ */
app.delete("/mahasiswa/:nim", (request, response) => {
  const index = mahasiswa.findIndex(({ nim }) => nim === request.params.nim);
  if (index === -1) {
    return responseError(response, 404, "Mahasiswa tidak ditemukan");
  }
  mahasiswa.splice(index, 1);
  return response.status(204).send();
});

/* 404 fallback */
app.use((request, response) =>
  responseError(response, 404, "Endpoint tidak ditemukan")
);

/* Error handler */
app.use((error, request, response, next) => {
  console.error("Kesalahan aplikasi:", error.message);
  return responseError(response, 500, "Terjadi kesalahan pada server");
});

app.listen(3007, () => {
  console.log("Latihan REST API berjalan di http://localhost:3007");
});