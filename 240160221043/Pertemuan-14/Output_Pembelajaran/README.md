# MINI PROJECT BACKEND — e-Warungku

## Identitas Mahasiswa

- **Nama:** Salwa Ananda Rachmat
- **NIM:** 240160221043
- **Program Studi:** Sistem Informasi
- **Kelas:** SI-VB
- **Mata Kuliah:** Pemrograman Backend Web
- **Pertemuan:** 14

---

## 22. Output Pembelajaran — Dokumentasi API dan Demo Integrasi

### A. Dokumentasi OpenAPI

Dokumentasi API e-Warungku dibuat menggunakan OpenAPI 3.1.0 dan Swagger UI.

Dokumentasi mencakup lima operasi endpoint utama:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/menu` | Menampilkan semua menu dan filter nama |
| POST | `/menu` | Menambahkan menu baru |
| GET | `/menu/{id}` | Mengambil detail menu berdasarkan ID |
| PATCH | `/menu/{id}` | Memperbarui data menu |
| DELETE | `/menu/{id}` | Menghapus menu |

Dokumentasi mencakup parameter query, parameter path, request body, serta status response seperti 200, 201, 204, 400, 404, 429, dan 500 sesuai operasi endpoint.

### B. Skema Error

Skema error menggunakan komponen `ResponsError` dengan struktur:

- `success`: status keberhasilan request.
- `code`: kode error.
- `message`: pesan error.
- `requestId`: pengenal unik request untuk membantu pelacakan kesalahan.

Contoh response error:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Menu tidak ditemukan",
  "requestId": "5fab3164-1847-4da8-8d2b-e89252f02782"
}
```

### C. API Client

File `api-client.ts` dibuat untuk melakukan pengujian integrasi API secara sederhana.

Pengujian yang dilakukan:

1. Membaca dokumen OpenAPI melalui `/openapi.json`.
2. Memeriksa keberadaan dokumentasi endpoint `/menu` dan `/menu/{id}`.
3. Mengirim request pertama ke `GET /menu`.
4. Memeriksa status HTTP 200 dan struktur data menu.
5. Mengirim request kedua ke `GET /menu/{id}` menggunakan ID menu pertama.
6. Memeriksa status HTTP 200 dan struktur response sebelum menggunakan data.

### D. Cara Menjalankan Project

**1. Menjalankan server**

Buka terminal pada folder project, kemudian jalankan:

```bash
npm run dev
```

Server berjalan pada:

`http://localhost:3012`

**2. Melihat dokumentasi API**

Buka browser dan akses:

- Swagger UI: `http://localhost:3012/docs`
- Dokumen OpenAPI JSON: `http://localhost:3012/openapi.json`

**3. Menjalankan API Client**

Pastikan server masih berjalan, kemudian buka terminal baru dan jalankan:

```bash
npm run client
```

### E. Hasil Pengujian

API Client berhasil membaca dokumentasi OpenAPI dan menjalankan dua request pengujian.

Output terminal:

```text
Dokumentasi OpenAPI berhasil dibaca.
Request 1 berhasil: GET /menu
Jumlah menu: 13
Request 2 berhasil: GET detail menu
Nama menu: Seblak Original
```

Pengujian response error juga berhasil dilakukan pada endpoint menu dengan ID yang tidak ditemukan. Response menampilkan kode `NOT_FOUND` dan `requestId`.

### F. Kesimpulan

Dokumentasi OpenAPI, skema error, dan API Client berhasil diimplementasikan pada mini project e-Warungku. API Client dapat membaca dokumentasi, mengirim request, serta memvalidasi status dan struktur response sebelum menggunakan data.