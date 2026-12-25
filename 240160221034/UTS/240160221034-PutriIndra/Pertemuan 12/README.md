# Mini Project Backend — Error Handling, Logging, dan Konfigurasi

## Praktikum Backend — Pertemuan 12

Project ini merupakan pengembangan REST API Sistem Perpustakaan dari pertemuan sebelumnya. Pada pertemuan ini, aplikasi dikembangkan dengan menerapkan pengelolaan error terpusat, structured logging, validasi konfigurasi environment, request tracking, dan graceful shutdown menggunakan Node.js, Express 5, TypeScript, Prisma ORM, dan SQLite.

## 1. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- dotenv

## 2. Fitur Aplikasi

Aplikasi menyediakan REST API untuk mengelola data buku pada sistem perpustakaan.

Fitur utama:
- Menampilkan daftar buku.
- Menampilkan detail buku berdasarkan ID.
- Menambahkan data buku.
- Mengubah data buku.
- Menghapus data buku.
- Memeriksa status server melalui endpoint health check.

## 3. Fitur Utama Pertemuan 12

### a. Centralized Error Handling

Menggunakan `AppError` dan error handler terpusat untuk menangani kesalahan aplikasi dengan format respons yang konsisten.

### b. Pemetaan Error Prisma

Menangani error database seperti:
- `P2002`: konflik data unik dengan status 409.
- `P2025`: data tidak ditemukan dengan status 404.

### c. Structured Logging

Mencatat aktivitas aplikasi dalam format JSON dengan informasi waktu, tingkat log, pesan, dan konteks.

### d. Redaksi Informasi Sensitif

Menyamarkan informasi sensitif seperti password sebelum data dicatat ke dalam log.

### e. Request ID

Setiap request mendapatkan ID unik melalui `X-Request-Id` untuk mempermudah pelacakan request.

### f. Validasi Environment

Memeriksa konfigurasi environment ketika aplikasi dimulai, termasuk `NODE_ENV`, `PORT`, `DATABASE_URL`, dan `LOG_LEVEL`.

### g. Graceful Shutdown

Menangani penghentian server secara teratur dengan menutup koneksi database setelah request yang sedang berjalan selesai diproses.

## 4. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3012
DATABASE_URL="file:./prisma/dev.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

File `.env` tidak boleh diunggah ke repository karena dapat berisi konfigurasi atau rahasia pribadi.

## 5. Cara Instalasi dan Menjalankan Project

Pastikan Node.js sudah terpasang.

### Langkah 1 — Install Dependencies

```bash
npm install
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

Server menggunakan port `3012` secara default.

## 6. Daftar Endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa status server |
| GET | `/api/buku` | Menampilkan seluruh buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

## 7. Hasil Pengujian

Pengujian dilakukan menggunakan Postman dan PowerShell untuk memastikan fitur aplikasi berjalan sesuai dengan yang diharapkan.

| No. | Skenario Pengujian | Hasil |
|---|---|---|
| 1 | Health check (`GET /health`) | Berhasil – 200 OK |
| 2 | Menambahkan buku valid | Berhasil – 201 Created |
| 3 | Menambahkan buku duplikat | Berhasil ditolak – 409 Conflict |
| 4 | Menambahkan buku dengan stok negatif | Berhasil ditolak – 400 Bad Request |
| 5 | Mengakses buku yang tidak ditemukan | Berhasil ditolak – 404 Not Found |
| 6 | Mengakses endpoint yang tidak tersedia | Berhasil ditolak – 404 Not Found |
| 7 | Mengirim body JSON tidak valid | Berhasil ditolak – 400 Bad Request |
| 8 | Mengirim request body melebihi 100 KB | Berhasil ditolak – 413 Payload Too Large |
| 9 | Menghentikan server menggunakan Ctrl+C | Berhasil – Graceful Shutdown |

Seluruh bukti pengujian disimpan di folder `bukti-testing`.

## 8. Struktur Bukti Pengujian

Folder `bukti-testing` berisi screenshot hasil pengujian aplikasi, mulai dari health check hingga graceful shutdown.