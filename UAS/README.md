# UAS — Sistem Informasi Perpustakaan

## 1. Deskripsi Project

Project ini merupakan aplikasi backend REST API Sistem Informasi Perpustakaan yang dikembangkan sebagai tugas Ujian Akhir Semester (UAS).

Aplikasi menyediakan layanan pengelolaan data buku, registrasi pengguna, login menggunakan JSON Web Token (JWT), serta pembatasan hak akses berdasarkan role pengguna.

Project dikembangkan menggunakan Express 5, TypeScript, Prisma ORM 7, dan SQLite. Aplikasi juga dilengkapi dengan middleware keamanan, validasi input, pencatatan log, penanganan error terpusat, serta dokumentasi API.

## 2. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- JSON Web Token (JWT)
- bcrypt
- Helmet
- CORS
- express-rate-limit
- Swagger / OpenAPI
- Postman
- Visual Studio Code

## 3. Fitur Aplikasi

1. **Manajemen Buku**
   - Menampilkan daftar buku.
   - Melihat detail buku.
   - Menambahkan buku.
   - Mengubah data buku.
   - Menghapus buku.

2. **Autentikasi Pengguna**
   - Registrasi pengguna.
   - Login menggunakan NIM dan password.
   - Pembuatan token JWT.
   - Verifikasi token autentikasi.

3. **Otorisasi Berdasarkan Role**
   - Admin dapat mengelola data buku.
   - Mahasiswa dapat mengakses fitur sesuai hak aksesnya.
   - Endpoint tertentu dilindungi middleware autentikasi dan otorisasi.

4. **Keamanan Aplikasi**
   - Helmet untuk HTTP security headers.
   - CORS untuk mengatur asal permintaan.
   - Rate limiting untuk membatasi jumlah permintaan.
   - Validasi data masukan.
   - Password disimpan dalam bentuk hash menggunakan bcrypt.

5. **Penanganan Error**
   - Penanganan error secara terpusat.
   - Format respons error yang konsisten.
   - Request ID untuk membantu pelacakan permintaan.

6. **Logging dan Monitoring**
   - JSON logger.
   - Health check.
   - Readiness check.
   - Graceful shutdown.

## 4. Persyaratan Sistem

Sebelum menjalankan project, pastikan perangkat memiliki:

- Node.js versi 24 atau kompatibel.
- npm.
- Git.
- Visual Studio Code atau editor kode lainnya.
- Postman untuk pengujian API.

## 5. Konfigurasi Environment

Buat file `.env` berdasarkan file `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3015
DATABASE_URL="file:./prisma/dev-uas.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173

# Konfigurasi JWT
JWT_SECRET=Tidak dicantumkan (rahasia)

# Konfigurasi akun admin awal
ADMIN_NIM=240160221034
ADMIN_NAMA=Putri Indra Lestari Aryanto
ADMIN_EMAIL=putriindra2907@gmail.com
ADMIN_PASSWORD=Tidak dicantumkan (rahasia)
```

**Catatan:**
- Konfigurasi di atas merupakan dokumentasi identitas dan pengaturan aplikasi.
- Password dan JWT Secret tidak dicantumkan karena bersifat rahasia.
- Pada file `.env` lokal yang digunakan untuk menjalankan aplikasi, password dan JWT Secret harus diisi dengan nilai asli yang valid.
- File `.env` tidak boleh diunggah ke repository GitHub.

## 6. Instalasi dan Menjalankan Project

### A. Clone Repository

```bash
git clone <URL_REPOSITORY>
```

Masuk ke direktori project:

```bash
cd UAS
```

### B. Instalasi Dependency

```bash
npm ci
```

### C. Konfigurasi Environment

Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi yang diperlukan.

### D. Generate Prisma Client

```bash
npm run prisma:generate
```

### E. Migrasi Database

```bash
npm run prisma:migrate
```

### F. Menyiapkan Akun Admin

```bash
node --experimental-strip-types ./prisma/seed.ts
```

Perintah ini digunakan untuk menyiapkan akun admin berdasarkan konfigurasi pada file `.env`.

### G. Menjalankan Server Development

```bash
npm run dev
```

### H. Build Project

```bash
npm run build
```

Untuk menjalankan hasil build:

```bash
npm start
```

## 7. Daftar Endpoint REST API

### A. Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi server |
| GET | `/ready` | Memeriksa kesiapan aplikasi |

### B. Autentikasi

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |

### C. Data Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

### D. Pengguna dan Proteksi

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/protected/me` | Melihat informasi pengguna yang sedang login |
| GET | `/protected/pengguna` | Mengakses data pengguna dengan hak akses tertentu |

Endpoint yang dilindungi memerlukan token JWT pada header Authorization.

## 8. Dokumentasi API

Dokumentasi API menggunakan OpenAPI dan Swagger UI.

- Swagger UI: `http://localhost:3015/docs`
- OpenAPI JSON: `http://localhost:3015/openapi.json`

Dokumentasi digunakan untuk melihat endpoint, metode HTTP, parameter, serta format request dan response API.

## 9. Autentikasi dan Otorisasi JWT

Aplikasi menggunakan JSON Web Token (JWT) untuk autentikasi pengguna.

Alur autentikasi:

1. Pengguna melakukan registrasi melalui `/auth/register`.
2. Password diproses menggunakan bcrypt sebelum disimpan.
3. Pengguna melakukan login melalui `/auth/login`.
4. Server memverifikasi NIM dan password.
5. Jika data benar, server menghasilkan token JWT.
6. Token digunakan untuk mengakses endpoint yang dilindungi.
7. Middleware memverifikasi token dan menentukan hak akses berdasarkan role pengguna.

### Hak Akses Pengguna

| Role | Hak Akses |
|---|---|
| Admin | Mengelola data buku dan mengakses fitur khusus admin |
| Mahasiswa | Mengakses fitur sesuai hak akses mahasiswa |

### Status HTTP

| Status | Keterangan |
|---|---|
| 200 | Permintaan berhasil |
| 201 | Data berhasil dibuat |
| 400 | Data permintaan tidak valid |
| 401 | Belum login atau token tidak valid |
| 403 | Tidak memiliki hak akses |
| 404 | Data atau endpoint tidak ditemukan |
| 409 | Terjadi konflik data |
| 500 | Kesalahan internal server |

## 10. Struktur Folder Project

```text
UAS/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── scripts/
│   └── preflight.ts
├── src/
│   ├── auth/
│   ├── client/
│   ├── config/
│   ├── controller/
│   ├── docs/
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   ├── service/
│   └── utils/
├── tests/
│   ├── unit/
│   └── integration/
├── bukti-testing/
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── server.ts
├── Dockerfile
├── compose.yaml
├── package.json
├── package-lock.json
├── prisma.config.ts
├── tsconfig.json
├── tsconfig.build.json
└── README.md
```

## 11. Menjalankan Pengujian

### A. Type Checking

```bash
npm run typecheck
```

### B. Build

```bash
npm run build
```

### C. Unit dan Integration Test

```bash
npm test
```

### D. Preflight Check

```bash
npm run preflight
```

## 12. Hasil Pengujian

Berdasarkan pengujian pada lingkungan bersih, hasil pengujian aplikasi adalah sebagai berikut:

| Pengujian | Hasil |
|---|---|
| Instalasi dependency menggunakan `npm ci` | Berhasil |
| Prisma generate | Berhasil |
| Migrasi database | Berhasil |
| Type checking | Berhasil |
| Build project | Berhasil |
| Seed akun admin | Berhasil |
| Unit test | 8 berhasil |
| Integration test | 17 berhasil |
| Total pengujian | 25 berhasil |
| Akses Swagger UI | Berhasil |
| Akses OpenAPI JSON | Berhasil |

### Dokumentasi Bukti Pengujian

Bukti pengujian aplikasi disimpan dalam folder `bukti-testing/` yang terdiri dari:

1. **Pengujian Postman:** berisi 9 screenshot pengujian autentikasi, otorisasi, serta operasi CRUD data buku.
2. **Pengujian Browser:** berisi 9 screenshot dokumentasi API, OpenAPI JSON, health check, readiness check, informasi API, daftar buku, detail buku, serta pengujian respons 404.

Seluruh screenshot digunakan sebagai dokumentasi hasil pengujian aplikasi.

### Skenario Pengujian API

1. Login menggunakan akun admin.
2. Memastikan login admin menghasilkan respons berhasil.
3. Menambahkan buku menggunakan token admin.
4. Memastikan permintaan tanpa token ditolak.
5. Melakukan registrasi akun mahasiswa.
6. Login menggunakan akun mahasiswa.
7. Memastikan mahasiswa tidak dapat menambahkan buku tanpa hak akses.
8. Mengubah data buku menggunakan akun admin.
9. Menghapus data buku menggunakan akun admin.
10. Memastikan data yang sudah dihapus tidak ditemukan kembali.

Seluruh pengujian otomatis menghasilkan 25 pengujian berhasil tanpa kegagalan.

## 13. Keputusan Teknis

1. **Express 5 dan TypeScript:** digunakan untuk membangun REST API dengan struktur kode yang terorganisasi.
2. **Prisma ORM 7 dan SQLite:** digunakan untuk mengelola akses database.
3. **JWT:** digunakan untuk autentikasi dan pembatasan akses.
4. **bcrypt:** digunakan untuk hashing password.
5. **Middleware Keamanan:** Helmet, CORS, dan rate limiting digunakan untuk meningkatkan keamanan aplikasi.
6. **Centralized Error Handling:** membuat penanganan kesalahan lebih konsisten.
7. **Logging:** membantu pemantauan dan penelusuran masalah aplikasi.

## 14. Keterbatasan dan Rencana Pengembangan

### Keterbatasan

- Database masih menggunakan SQLite.
- Aplikasi belum dilengkapi antarmuka frontend.
- Fitur pengelolaan data masih berfokus pada kebutuhan utama perpustakaan.
- Fitur peminjaman dan pengembalian buku belum tersedia secara lengkap.

### Rencana Pengembangan

- Pembuatan frontend untuk pengguna dan admin.
- Fitur peminjaman dan pengembalian buku.
- Fitur pencarian dan filter buku.
- Fitur laporan transaksi perpustakaan.
- Penggunaan database server untuk kebutuhan produksi.

## 15. Docker dan Deployment

Project menyediakan `Dockerfile` dan `compose.yaml` untuk mendukung penggunaan Docker.

Membangun image:

```bash
docker compose build
```

Menjalankan container:

```bash
docker compose up
```

Menghentikan container:

```bash
docker compose down
```

Konfigurasi environment dan database perlu disesuaikan dengan lingkungan deployment.

## 16. Penggunaan AI

Dalam proses pengembangan project, AI digunakan sebagai alat bantu pembelajaran dan pengembangan.

Penggunaan AI meliputi:

- Membantu memahami konsep backend dan REST API.
- Membantu memahami Express dan TypeScript.
- Membantu mempelajari Prisma ORM dan pengelolaan database.
- Membantu memahami autentikasi dan otorisasi JWT.
- Membantu menganalisis error.
- Membantu menyusun dokumentasi dan skenario pengujian.

Hasil pengembangan tetap diperiksa dan diuji kembali agar sesuai dengan kebutuhan project.

## 17. Kesimpulan

Project Sistem Informasi Perpustakaan berhasil dikembangkan sebagai aplikasi backend REST API menggunakan Express 5, TypeScript, Prisma ORM 7, dan SQLite.

Aplikasi menyediakan fitur pengelolaan data buku, autentikasi pengguna menggunakan JWT, otorisasi berdasarkan role, middleware keamanan, logging, serta penanganan error.

Berdasarkan pengujian pada lingkungan bersih, proses instalasi, konfigurasi database, type checking, build, seed, dokumentasi API, serta 25 pengujian otomatis berhasil dijalankan.

Dengan demikian, project ini telah memenuhi kebutuhan utama pengembangan backend Sistem Informasi Perpustakaan sebagai tugas Ujian Akhir Semester.