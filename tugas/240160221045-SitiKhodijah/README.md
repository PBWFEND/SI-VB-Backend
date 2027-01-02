# UTS Mini Project Backend

**Nama:** Siti Khodijah
**NIM:** 240160221045
**Mata Kuliah:** Praktikum Backend

## 1. Deskripsi

Aplikasi REST API sederhana untuk mengelola data buku pada sistem perpustakaan. Aplikasi ini dikembangkan menggunakan Node.js, Express 5, TypeScript, Prisma ORM 7, dan SQLite.

Pada pengembangan selanjutnya, aplikasi dilengkapi dengan fitur autentikasi pengguna berupa Register dan Login. Fitur ini memungkinkan pengguna membuat akun dan melakukan login menggunakan email dan password.

## 2. Teknologi yang Digunakan

- Node.js 20+
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- LibSQL Adapter
- Scrypt untuk hashing password
- JSON Web Token (JWT)

## 3. Struktur Proyek

```text
Pertemuan_12/
├── bukti-testing/
│   ├── 01-health-check.png.jpeg
│   ├── 02-validasi-error.png.jpeg
│   ├── 03-not-found.png.jpeg
│   ├── 04-unauthorized.png.jpeg
│   ├── 05-conflict.png.jpeg
│   ├── 06-rate-limit.png.jpeg
│   ├── 07-request-id-logging.png.jpeg
│   ├── 08-logger-redaction.png.jpeg
│   └── 09-graceful-shutdown.png.jpeg
├── Latihan/
└── Tugas/
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    ├── src/
    │   ├── config/
    │   ├── controller/
    │   ├── errors/
    │   ├── logger/
    │   ├── middleware/
    │   ├── routes/
    │   └── service/
    ├── .env (tidak di-commit)
    ├── .env.example
    ├── .gitignore
    ├── app.ts
    ├── client.ts
    ├── kuis-formatif.md
    ├── package.json
    ├── package-lock.json
    ├── prisma.config.ts
    ├── README.md
    ├── server.ts
    └── tsconfig.json
```

Folder `Latihan` digunakan untuk menyimpan project latihan, folder `Tugas` berisi implementasi tugas P12, sedangkan `bukti-testing` berisi dokumentasi hasil pengujian.

## 4. Instalasi dan Menjalankan Proyek

### 4.1 Install Dependencies

Jalankan perintah:

```bash
npm install
```

### 4.2 Konfigurasi Environment

Buat file `.env` berdasarkan file `.env.example`.

Sesuaikan konfigurasi database dan port server dengan konfigurasi proyek. File `.env` tidak boleh dibagikan atau dimasukkan ke repository karena berisi informasi rahasia.

### 4.3 Migrasi Database

Jalankan perintah berikut untuk menerapkan struktur database:

```bash
npx prisma migrate dev
```

### 4.4 Generate Prisma Client

```bash
npx prisma generate
```

### 4.5 Menjalankan Server

Jalankan aplikasi menggunakan:

```bash
npm run dev
```

Server berjalan pada alamat:

```text
http://localhost:3008
```

Health check dapat diakses melalui:

```text
http://localhost:3008/health
```

## 5. Endpoint API

### 5.1 Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi API |

### 5.2 Autentikasi Pengguna

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan akun pengguna |
| POST | `/auth/login` | Melakukan login pengguna |

### 5.3 Pengelolaan Data Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/buku` | Mengambil semua data buku |
| GET | `/api/buku/:id` | Mengambil detail buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan data buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus data buku |

## 6. Contoh Request API

### 6.1 Register Pengguna

Endpoint:

```text
POST http://localhost:3008/auth/register
```

Contoh request body:

```json
{
  "nama": "Siti Khodijah",
  "nim": "240160221045",
  "email": "siti.test@example.com",
  "password": "Password123"
}
```

Jika berhasil, server memberikan respons:

```json
{
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Siti Khodijah",
    "nim": "240160221045",
    "email": "siti.test@example.com",
    "createdAt": "2026-12-24T07:08:50.929Z"
  }
}
```

Password tidak ditampilkan dalam respons.

### 6.2 Login Pengguna

Endpoint:

```text
POST http://localhost:3008/auth/login
```

Contoh request body:

```json
{
  "email": "siti.test@example.com",
  "password": "Password123"
}
```

Jika berhasil, server memberikan respons:

```json
{
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Siti Khodijah",
    "nim": "240160221045",
    "email": "siti.test@example.com",
    "createdAt": "2026-12-24T07:08:50.929Z"
  }
}
```

### 6.3 Menambahkan Buku

Endpoint:

```text
POST http://localhost:3008/api/buku
```

Contoh request body:

```json
{
  "judul": "Laskar Pelangi",
  "penulis": "Andrea Hirata",
  "tahun": 2005,
  "stok": 10
}
```

### 6.4 Mengubah Stok Buku

```text
PATCH http://localhost:3008/api/buku/2
```

Contoh request body:

```json
{
  "stok": 15
}
```

### 6.5 Menghapus Buku

```text
DELETE http://localhost:3008/api/buku/2
```

## 7. Arsitektur Aplikasi

Aplikasi menggunakan pemisahan tanggung jawab untuk mempermudah pengelolaan kode.

- **Routes:** Mengatur endpoint API dan menghubungkan request ke controller.
- **Controller:** Menangani request, validasi input, dan memberikan response.
- **Service:** Menangani proses bisnis dan pengolahan data melalui Prisma.
- **Client:** Mengatur koneksi database menggunakan Prisma Adapter.

## 8. Autentikasi JWT dan Authorization

Pada tahap P10, aplikasi dilengkapi autentikasi menggunakan JSON Web Token (JWT) dan pembatasan hak akses berdasarkan role pengguna.

### 8.1 Konfigurasi JWT

Atur konfigurasi berikut pada file `.env`:

- `JWT_SECRET`: Kunci rahasia untuk proses pembuatan dan verifikasi token.
- `JWT_EXPIRES_IN`: Masa berlaku token, menggunakan nilai `15m` (15 menit).

Jangan membagikan file `.env` karena berisi konfigurasi rahasia.

### 8.2 Login dan Pembuatan Token

Endpoint:

`POST http://localhost:3008/auth/login`

Contoh request body:

```json
{
  "email": "email-pengguna",
  "password": "password-pengguna"
}
```

### 8.3 Endpoint Terlindungi

Endpoint berikut memerlukan token JWT melalui header Authorization dengan format:

`Authorization: Bearer <accessToken>`

| Method | Endpoint | Hak Akses |
|---|---|---|
| GET | `/protected/me` | Semua pengguna yang sudah login |
| GET | `/protected/pengguna` | Dosen |
| GET | `/protected/staf` | Staf |

### 8.4 Pembatasan Hak Akses

- **Mahasiswa:** Dapat mengakses profil sendiri.
- **Staf:** Dapat mengakses profil sendiri dan halaman khusus staf.
- **Dosen:** Dapat mengakses profil sendiri dan daftar pengguna.

Role ditentukan oleh sistem dan tidak dapat ditentukan sendiri melalui proses registrasi.

### 8.5 Penanganan Status Autentikasi

- **401 Unauthorized:** Token tidak ditemukan, tidak valid, atau sudah kedaluwarsa.
- **403 Forbidden:** Pengguna sudah terautentikasi, tetapi tidak memiliki hak akses.

### 8.6 Hasil Pengujian

Pengujian dilakukan untuk memastikan proses autentikasi JWT dan pembatasan hak akses berdasarkan role berjalan sesuai ketentuan.

| No. | Skenario Pengujian | Hasil yang Diharapkan | Hasil |
|---|---|---|---|
| 1 | Login menggunakan akun valid | Mendapatkan access token JWT | Berhasil |
| 2 | Mengakses profil menggunakan token valid | Mendapatkan data profil pengguna | Berhasil |
| 3 | Mengakses profil tanpa token | Ditolak dengan status 401 Unauthorized | Berhasil |
| 4 | Mengakses profil menggunakan token tidak valid | Ditolak dengan status 401 Unauthorized | Berhasil |
| 5 | Mahasiswa mengakses endpoint khusus dosen | Ditolak dengan status 403 Forbidden | Berhasil |
| 6 | Dosen mengakses endpoint daftar pengguna | Mendapatkan daftar pengguna | Berhasil |
| 7 | Staf mengakses endpoint khusus staf | Mendapatkan akses ke halaman khusus staf | Berhasil |
| 8 | Staf mengakses endpoint khusus dosen | Ditolak dengan status 403 Forbidden | Berhasil |
| 9 | Registrasi dengan mengirimkan role secara manual | Ditolak oleh sistem | Berhasil |

Berdasarkan hasil pengujian, autentikasi JWT dan pembatasan hak akses berdasarkan role telah berjalan sesuai dengan skenario yang diuji.

## 9. Kesimpulan

Pada tahap P10, aplikasi backend telah menerapkan autentikasi JWT dan authorization berdasarkan role pengguna. Middleware digunakan untuk memeriksa token serta membatasi akses sesuai hak pengguna.

## 10. Penggunaan AI

AI digunakan sebagai alat bantu dalam memahami konsep JWT, proses autentikasi dan otorisasi, serta membantu pemeriksaan kode program dan penyusunan dokumentasi.

Saran yang diberikan AI diterapkan setelah disesuaikan dengan kebutuhan proyek. Implementasi diverifikasi melalui pengujian endpoint, meliputi login, akses tanpa token, token tidak valid, dan pembatasan hak akses berdasarkan role.

Pengujian dilakukan secara langsung pada aplikasi untuk memastikan fitur berjalan sesuai kebutuhan. Informasi sensitif seperti JWT_SECRET, file `.env`, dan token asli tidak disertakan dalam dokumentasi.

# 11. P12 - Operational Resilience (Ketahanan Operasional)

## 11.1 Tujuan

Pengembangan P12 bertujuan meningkatkan ketahanan operasional aplikasi backend agar mampu menangani kesalahan secara konsisten, mencatat aktivitas request, menjaga keamanan informasi, memvalidasi konfigurasi aplikasi, serta melakukan penghentian server secara terkontrol.

## 11.2 Implementasi

Fitur ketahanan operasional yang diterapkan:

1. **AppError:** Menyediakan kelas error khusus dengan status HTTP dan kode error yang konsisten.
2. **Centralized Error Handler:** Menangani error dari controller dan middleware melalui satu pusat penanganan di `app.ts`.
3. **Database Error Mapping:** Memetakan error Prisma seperti P2002, P2025, dan P2003 menjadi respons aplikasi yang sesuai.
4. **Structured Logger:** Mencatat log dalam format JSON dengan timestamp, level, pesan, dan konteks. Informasi sensitif seperti password dan token disamarkan.
5. **Request ID:** Setiap request mendapatkan `X-Request-Id` untuk membantu pelacakan.
6. **Request Duration:** Logger mencatat durasi pemrosesan request dalam milidetik.
7. **Environment Validation:** Memvalidasi DATABASE_URL, PORT, JWT_SECRET, JWT_EXPIRES_IN, dan LOG_LEVEL saat aplikasi dijalankan.
8. **Graceful Shutdown:** Server menangani SIGINT dan SIGTERM, menutup HTTP server, serta memutus koneksi database secara terkontrol.

## 11.3 Kode Error

| Kode Error | HTTP Status | Keterangan |
|---|---:|---|
| VALIDATION_ERROR | 400 | Data atau input tidak valid |
| BAD_REQUEST | 400 | Permintaan tidak valid |
| UNAUTHORIZED | 401 | Autentikasi diperlukan atau token tidak valid |
| FORBIDDEN | 403 | Hak akses tidak mencukupi |
| NOT_FOUND | 404 | Data atau endpoint tidak ditemukan |
| CONFLICT | 409 | Data duplikat |
| RATE_LIMITED | 429 | Batas permintaan terlampaui |
| INTERNAL_ERROR | 500 | Kesalahan internal server |
| SERVICE_UNAVAILABLE | 503 | Layanan atau database tidak tersedia |

## 11.4 Pengujian Ketahanan Operasional

Pengujian dilakukan untuk memastikan mekanisme ketahanan operasional dapat berjalan sesuai dengan skenario yang telah ditentukan.

| No. | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual |
|---|---|---|---|
| 1 | Mengakses endpoint health check | HTTP 200 | Berhasil |
| 2 | Mengakses endpoint yang tidak tersedia | HTTP 404, NOT_FOUND | Berhasil |
| 3 | Mengirim data buku tidak valid | HTTP 400, VALIDATION_ERROR | Berhasil |
| 4 | Mengakses profil tanpa token | HTTP 401, UNAUTHORIZED | Berhasil |
| 5 | Mengakses data buku yang tidak ditemukan | HTTP 404, NOT_FOUND | Berhasil |
| 6 | Registrasi menggunakan NIM atau email duplikat | HTTP 409, CONFLICT | Berhasil |
| 7 | Melampaui batas request login | HTTP 429, RATE_LIMITED | Berhasil |
| 8 | Memeriksa header request | X-Request-Id tersedia | Berhasil |
| 9 | Memeriksa log request | Timestamp, status, request ID, dan durasi tercatat | Berhasil |
| 10 | Mengirim SIGINT untuk menghentikan server | Server dan koneksi database ditutup secara terkontrol | Berhasil |

## 11.5 Contoh Struktur Log

Contoh format log request berikut merupakan ilustrasi struktur log yang dihasilkan aplikasi:

```json
{
  "timestamp": "2027-01-01T10:00:00.000Z",
  "level": "info",
  "message": "HTTP request selesai",
  "requestId": "contoh-request-id",
  "method": "GET",
  "path": "/health",
  "statusCode": 200,
  "durationMs": 5
}
```

Log tersebut memuat informasi waktu, level log, pesan, identitas request, metode HTTP, endpoint, status respons, dan durasi pemrosesan.

## 11.6 Hasil Pengujian Redaksi Logger

Pengujian dilakukan menggunakan data simulasi untuk memastikan informasi sensitif tidak ditampilkan secara langsung pada log.

Contoh hasil log aktual:

```json
{
  "timestamp": "2027-01-01T13:19:27.023Z",
  "level": "info",
  "message": "Uji redaksi",
  "password": "[REDACTED]",
  "token": "[REDACTED]",
  "authorization": "[REDACTED]"
}
```

Hasil pengujian menunjukkan bahwa nilai password, token, dan authorization berhasil disamarkan sehingga informasi sensitif tidak ditampilkan secara langsung.

## 11.7 Hasil Pengujian Graceful Shutdown

Server dihentikan menggunakan sinyal SIGINT (Ctrl+C). Log menunjukkan proses shutdown dimulai dan koneksi database berhasil diputus.

Contoh log aktual:

```json
{
  "timestamp": "2027-01-01T17:00:48.654Z",
  "level": "info",
  "message": "Memulai graceful shutdown",
  "signal": "SIGINT"
}
```

```json
{
  "timestamp": "2027-01-01T17:00:48.678Z",
  "level": "info",
  "message": "Koneksi database berhasil diputus."
}
```

Berdasarkan hasil pengujian, proses penghentian server dan pemutusan koneksi database berhasil dilakukan secara terkontrol.

## 11.8 Dokumentasi Bukti Pengujian

Bukti pengujian disimpan pada folder `bukti-testing` di dalam direktori `Pertemuan_12`.

Dokumentasi tersebut terdiri dari sembilan screenshot yang mencakup:

1. Pengujian health check.
2. Pengujian validasi input.
3. Pengujian endpoint tidak ditemukan.
4. Pengujian akses tanpa token.
5. Pengujian data duplikat.
6. Pengujian batas percobaan login.
7. Pengujian request ID dan logging.
8. Pengujian redaksi logger.
9. Pengujian graceful shutdown.

## 11.9 Kesimpulan P12

Implementasi Operational Resilience menambahkan mekanisme penanganan error terpusat, pemetaan error database, structured logging dengan redaksi informasi sensitif, identifikasi dan pengukuran durasi request, validasi konfigurasi environment, serta graceful shutdown.

Dengan penerapan fitur tersebut, aplikasi diharapkan lebih konsisten dalam menangani kesalahan, lebih mudah dipantau, dan mampu melakukan penghentian layanan secara terkontrol.
