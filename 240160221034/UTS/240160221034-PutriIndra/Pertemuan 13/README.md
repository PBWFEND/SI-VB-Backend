# Mini Project Backend — Testing REST API

## Praktikum Backend — Pertemuan 13

Project ini merupakan pengembangan REST API Sistem Perpustakaan dengan menerapkan pengujian otomatis menggunakan fitur bawaan Node.js, yaitu `node:test` dan `node:assert/strict`.

Pengujian dilakukan untuk memastikan fungsi validasi dan setiap endpoint REST API berjalan sesuai kebutuhan, termasuk ketika menerima input yang tidak valid, data tidak ditemukan, atau terjadi konflik data.

## 1. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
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
- Memeriksa status server melalui endpoint health check.

## 3. Implementasi Pengujian

### A. Unit Testing

Unit testing dilakukan untuk menguji fungsi validasi secara terpisah tanpa harus menjalankan seluruh aplikasi.

Fungsi yang diuji meliputi:

- `ambilId`: memvalidasi ID buku.
- `periksaBukuBaru`: memvalidasi data buku baru.
- `periksaPerubahanBuku`: memvalidasi data perubahan buku.
- `susunDataPatch`: menyusun data yang akan diperbarui.

### B. Integration Testing

Integration testing dilakukan untuk memastikan endpoint REST API dapat bekerja bersama aplikasi Express dan database SQLite.

Skenario pengujian meliputi:

- Request berhasil.
- Input tidak valid.
- Data tidak ditemukan.
- Data duplikat.
- Proses perubahan data.
- Proses penghapusan data.
- Konsistensi response API.

### C. Response Contract

Pengujian memastikan response error memiliki struktur informasi yang konsisten, yaitu:

- `success`: status keberhasilan request.
- `code`: kode jenis kesalahan.
- `message`: pesan kesalahan.
- `details`: informasi tambahan jika tersedia.
- `requestId`: identitas unik request.

### D. Pengujian Deterministik

Pengujian deterministik dilakukan untuk memastikan request dengan kondisi database yang sama menghasilkan response yang konsisten.

Penggunaan `beforeEach` membantu membersihkan data sebelum setiap pengujian sehingga hasil test tidak bergantung pada test sebelumnya.

### E. Type Checking

Pemeriksaan tipe TypeScript dilakukan menggunakan perintah `npm run typecheck` untuk menemukan kesalahan tipe sebelum aplikasi dijalankan.

## 4. Konfigurasi Environment

Buat file `.env` berdasarkan file `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3013
DATABASE_URL="file:./prisma/dev-pertemuan-13.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

Keterangan:

- `NODE_ENV`: menentukan lingkungan aplikasi.
- `PORT`: menentukan port server.
- `DATABASE_URL`: menentukan lokasi database SQLite.
- `LOG_LEVEL`: menentukan tingkat pencatatan log.
- `CORS_ORIGIN`: menentukan origin yang diizinkan.

File `.env` tidak boleh diunggah ke repository karena dapat berisi konfigurasi atau informasi sensitif. Gunakan `.env.example` sebagai contoh konfigurasi.

## 5. Instalasi dan Menjalankan Project

Pastikan Node.js dan npm sudah terpasang.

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
npm start
```

Server berjalan menggunakan port `3013` secara default.

## 6. Menjalankan Pengujian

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

## 8. Hasil Pengujian

Pengujian dilakukan menggunakan fitur bawaan Node.js, yaitu `node:test` dan `node:assert/strict`.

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

Seluruh pengujian berhasil dijalankan tanpa kegagalan.

Pemeriksaan TypeScript menggunakan `npm run typecheck` juga berhasil dijalankan tanpa kesalahan.

## 9. Struktur Folder Pengujian

```text
tests/
├── unit/
│   └── validasi.test.ts
└── integration/
    └── buku.test.ts
```

Keterangan:

- `validasi.test.ts` berisi pengujian unit untuk fungsi validasi.
- `buku.test.ts` berisi pengujian integrasi endpoint REST API.

## 10. Kesimpulan

Pada Pertemuan 13, REST API Sistem Perpustakaan telah dilengkapi dengan unit testing dan integration testing menggunakan fitur bawaan Node.js.

Pengujian dilakukan untuk memastikan fungsi validasi, endpoint REST API, struktur response error, serta konsistensi hasil pengujian berjalan sesuai kebutuhan.

Dari total 25 pengujian, seluruhnya berhasil dijalankan tanpa kegagalan. Pemeriksaan tipe TypeScript juga berhasil dilakukan menggunakan `npm run typecheck`.