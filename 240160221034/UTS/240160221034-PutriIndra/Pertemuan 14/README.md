# Mini Project Backend — Dokumentasi API dan API Client

## Praktikum Backend — Pertemuan 14

Project ini merupakan pengembangan REST API Sistem Perpustakaan dengan menerapkan dokumentasi API menggunakan OpenAPI 3.1.0 dan pembuatan API Client menggunakan fitur `fetch` bawaan Node.js.

Dokumentasi API digunakan untuk menjelaskan endpoint, parameter, request body, dan response. API Client digunakan untuk mengirim request ke server serta memeriksa kesesuaian response yang diterima.

## 1. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- OpenAPI 3.1.0
- Node.js Fetch API
- `node:test`
- `node:assert/strict`

## 2. Fitur Aplikasi

Aplikasi menyediakan REST API untuk mengelola data buku pada sistem perpustakaan.

Fitur utama:

- Menampilkan daftar buku.
- Menampilkan detail buku berdasarkan ID.
- Menambahkan data buku.
- Mengubah data buku.
- Menghapus data buku.
- Memeriksa status server melalui health check.
- Menyediakan dokumentasi API dalam format OpenAPI.
- Menyediakan halaman dokumentasi API.
- Menjalankan API Client untuk menguji request dan response.

## 3. Implementasi Dokumentasi API

Dokumentasi API dibuat menggunakan spesifikasi OpenAPI 3.1.0.

Dokumentasi mencakup:

- Informasi API dan versi.
- Daftar endpoint REST API.
- HTTP method yang digunakan.
- Parameter path dan query.
- Request body.
- Response dan HTTP status code.
- Schema data buku dan response error.

Dokumentasi tersedia melalui dua endpoint:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/openapi.json` | Menampilkan spesifikasi OpenAPI dalam format JSON |
| GET | `/docs` | Menampilkan halaman dokumentasi API |

## 4. Implementasi API Client

API Client dibuat pada file `src/client/api-client.ts`.

API Client menggunakan fungsi `fetch` untuk berkomunikasi dengan server.

Proses yang dilakukan:

1. Mengambil dokumentasi OpenAPI dari server.
2. Memeriksa versi dan keberadaan endpoint pada dokumentasi.
3. Mengirim request POST untuk menambahkan buku.
4. Memeriksa status response dan struktur data buku.
5. Mengirim request GET untuk mengambil detail buku.
6. Memeriksa kembali kesesuaian response.

API Client dapat dijalankan menggunakan perintah:

```bash
npm run client
```

Jika seluruh proses berhasil, terminal menampilkan pesan:

```text
=== SEMUA PENGUJIAN CLIENT BERHASIL ===
```

## 5. Konfigurasi Environment

Buat file `.env` berdasarkan file `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3014
DATABASE_URL="file:./prisma/dev-pertemuan-14.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

Keterangan:

- `NODE_ENV`: menentukan lingkungan aplikasi.
- `PORT`: menentukan port server.
- `DATABASE_URL`: menentukan lokasi database SQLite.
- `LOG_LEVEL`: menentukan tingkat pencatatan log.
- `CORS_ORIGIN`: menentukan origin yang diizinkan.

File `.env` tidak boleh diunggah ke repository. Gunakan `.env.example` sebagai contoh konfigurasi.

## 6. Instalasi dan Menjalankan Project

### Langkah 1 — Install Dependencies

```bash
npm ci
```

### Langkah 2 — Generate Prisma Client

```bash
npx prisma generate
```

### Langkah 3 — Jalankan Migrasi Database

```bash
npx prisma migrate dev
```

### Langkah 4 — Jalankan Server

```bash
npm run dev
```

Server berjalan menggunakan port `3014` secara default.

## 7. Daftar Endpoint REST API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Menampilkan informasi aplikasi |
| GET | `/health` | Memeriksa status server |
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |
| GET | `/openapi.json` | Menampilkan dokumentasi OpenAPI |
| GET | `/docs` | Menampilkan halaman dokumentasi API |

## 8. Menjalankan Pengujian

### A. Menjalankan Seluruh Test

```bash
npm test
```

### B. Menjalankan Unit Test

```bash
node --experimental-strip-types --test tests/unit/validasi.test.ts
```

### C. Menjalankan Integration Test

```bash
node --experimental-strip-types --test tests/integration/buku.test.ts
```

### D. Memeriksa Tipe TypeScript

```bash
npm run typecheck
```

### E. Menjalankan API Client

```bash
npm run client
```

## 9. Hasil Pengujian

Pengujian dilakukan menggunakan Postman, API Client, dan fitur bawaan Node.js.

Hasil pengujian otomatis:

| No. | Jenis Pengujian | Jumlah Test | Hasil |
|---|---|---:|---|
| 1 | Unit Testing | 8 | Berhasil |
| 2 | Integration Testing | 17 | Berhasil |
| | **Total** | **25** | **Berhasil** |

Hasil pengujian terakhir:

- Total test: 25
- Test berhasil: 25
- Test gagal: 0
- Test dilewati: 0
- Type checking: Berhasil
- API Client: Berhasil

Dokumentasi OpenAPI berhasil dibaca oleh API Client. Request POST berhasil menambahkan buku dan request GET berhasil mengambil detail buku.

## 10. Struktur Folder

```text
src/
├── client/
│   └── api-client.ts
└── docs/
    ├── openapi.ts
    └── docs.routes.ts

tests/
├── unit/
│   └── validasi.test.ts
└── integration/
    └── buku.test.ts
```

Keterangan:

- `api-client.ts` berisi kode untuk mengirim request dan memeriksa response API.
- `openapi.ts` berisi spesifikasi dokumentasi OpenAPI.
- `docs.routes.ts` menyediakan endpoint dokumentasi API.
- `validasi.test.ts` berisi pengujian unit fungsi validasi.
- `buku.test.ts` berisi pengujian integrasi endpoint REST API.

## 11. Kesimpulan

Pada Pertemuan 14, REST API Sistem Perpustakaan telah dilengkapi dengan dokumentasi API menggunakan OpenAPI 3.1.0 dan API Client menggunakan Fetch API.

Dokumentasi API membantu menjelaskan penggunaan endpoint, parameter, request body, dan response. API Client membantu menguji komunikasi antara client dan server serta memeriksa kesesuaian data yang diterima.

Berdasarkan hasil pengujian, seluruh 25 test otomatis berhasil dijalankan tanpa kegagalan. Pemeriksaan tipe TypeScript dan pengujian API Client juga berhasil dilakukan.