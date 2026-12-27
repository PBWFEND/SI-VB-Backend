# Dokumentasi API dan Demo Integrasi – Sistem Perpustakaan

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B

---

Project ini merupakan pengembangan REST API Sistem Informasi Perpustakaan menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite. Project dibuat untuk memenuhi tugas Pertemuan 14, yaitu dokumentasi API menggunakan OpenAPI serta demo integrasi antara client dan server.

Dokumentasi API disusun menggunakan OpenAPI 3.0.3 dan ditampilkan melalui Swagger UI. Project juga dilengkapi autentikasi JWT, validasi request, middleware keamanan, rate limiter, penanganan error terpusat, serta pengujian otomatis.

## 1. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript |
| TypeScript | Pengembangan aplikasi dengan tipe data |
| Express.js | Framework REST API |
| Prisma ORM | Pengelolaan database |
| SQLite | Database aplikasi |
| JWT | Autentikasi dan otorisasi |
| Helmet | Pengamanan HTTP headers |
| express-rate-limit | Pembatasan jumlah request |
| Swagger UI Express | Tampilan dokumentasi API |
| OpenAPI 3.0.3 | Standar dokumentasi API |
| YAML | Format dokumen OpenAPI |
| AJV | Validasi struktur data |

## 2. Struktur Folder

```text
Tugas Dokumentasi API dan Demo Integrasi/
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── buku.controller.ts
│   │   ├── pengguna.controller.ts
│   │   └── pinjaman.controller.ts
│   ├── errors/
│   │   └── app-error.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── request-tracker.middleware.ts
│   │   └── validate.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── buku.routes.ts
│   │   ├── pengguna.routes.ts
│   │   ├── pinjaman.routes.ts
│   │   └── staf.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── buku.service.ts
│   │   ├── pengguna.service.ts
│   │   └── pinjaman.service.ts
│   └── utils/
│       ├── logger.ts
│       ├── openapi-validator.ts
│       ├── shutdown.ts
│       └── ...
│
├── tests/
│   ├── auth.test.ts
│   ├── buku.test.ts
│   ├── pengguna.test.ts
│   ├── pinjaman.test.ts
│   ├── contract-determinism.test.ts
│   └── openapi.test.ts
│
├── app.ts
├── server.ts
├── client.ts
├── openapi.yaml
├── openapi-client.ts
├── test-all-tugas.ts
├── prisma7.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
├── .env
├── .env.example
├── dev.db
└── README.md
```

## 3. Persiapan Project

### Prasyarat

Pastikan perangkat sudah memiliki:

- Node.js
- npm
- Git (jika menggunakan Git untuk pengelolaan versi)

### Instalasi Dependency

Clone repository atau buka folder project, kemudian jalankan:

```bash
npm install
```

### Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Sesuaikan konfigurasi environment dengan kebutuhan project, terutama koneksi database, konfigurasi JWT, port server, dan pengaturan CORS.

File `.env` digunakan untuk menyimpan konfigurasi lokal dan tidak disertakan dalam repository.

### Database

Project menggunakan SQLite dengan database pengembangan `dev.db`.

Untuk menyiapkan database dan Prisma Client, jalankan perintah Prisma sesuai konfigurasi project:

```bash
npx prisma generate
```

Database yang digunakan untuk menjalankan aplikasi adalah `dev.db`.

## 4. Menjalankan Aplikasi

### Development Server

Jalankan:

```bash
npm run dev
```

Server berjalan menggunakan `tsx watch server.ts`.

Secara default, server dapat diakses melalui:

```text
http://localhost:3000
```

Port mengikuti konfigurasi environment apabila diubah.

### Menjalankan Server

Untuk menjalankan aplikasi tanpa mode watch:

```bash
npm start
```

## 5. Dokumentasi OpenAPI dan Swagger UI

Dokumentasi API dibuat menggunakan OpenAPI 3.0.3 dan disimpan pada file:

```text
openapi.yaml
```

Dokumentasi dapat diakses melalui dua endpoint berikut.

| Endpoint | Keterangan |
|---|---|
| `http://localhost:3000/docs` | Tampilan dokumentasi Swagger UI |
| `http://localhost:3000/openapi.json` | Dokumen OpenAPI dalam format JSON |

Swagger UI digunakan untuk melihat endpoint, parameter, request body, response, serta mencoba API secara langsung melalui browser.

Dokumentasi mencakup endpoint Health Check, autentikasi, manajemen buku, pengguna, peminjaman, dan pengembalian buku.

## 6. Daftar Endpoint API

Endpoint yang tersedia pada aplikasi dikelompokkan menjadi:

| Kelompok | Base Path | Keterangan |
|---|---|---|
| Health Check | `/health` | Memeriksa kondisi server |
| Dokumentasi JSON | `/openapi.json` | Menampilkan dokumen OpenAPI |
| Autentikasi | `/auth` | Registrasi dan login JWT |
| Manajemen Buku | `/api/buku` | Pengelolaan data buku |
| Manajemen Buku | `/buku` | Akses route buku |
| Manajemen Pengguna | `/pengguna` | Pengelolaan data pengguna |
| Peminjaman | `/pinjaman` | Pengelolaan peminjaman dan pengembalian |
| Staf | `/staf` | Endpoint khusus staf |

Detail method, parameter, request body, dan response setiap endpoint dapat dilihat pada Swagger UI.

## 7. Autentikasi dan Otorisasi

Project menggunakan JSON Web Token (JWT) untuk proses autentikasi.

Fitur autentikasi meliputi:

- Registrasi akun baru.
- Login menggunakan email dan password.
- Password disimpan dalam bentuk hash, bukan teks asli.
- Pembuatan token JWT setelah login berhasil.
- Validasi token pada endpoint yang membutuhkan autentikasi.
- Pembatasan akses berdasarkan role pengguna.

Role default untuk akun yang didaftarkan adalah `pengguna`.

## 8. Keamanan Aplikasi

Beberapa mekanisme keamanan yang diterapkan:

### Helmet

Digunakan untuk membantu mengamankan HTTP response headers.

### Request Tracker

Setiap request mendapatkan identitas unik melalui `X-Request-Id`. Identitas tersebut juga digunakan dalam response error melalui properti `requestId`.

### CORS

Menggunakan konfigurasi allowlist untuk membatasi origin yang diperbolehkan mengakses API.

### Body Size Limit

Ukuran request body dibatasi maksimal 10 KB untuk mengurangi risiko payload berukuran terlalu besar.

### Rate Limiter

Terdapat pembatasan jumlah request untuk mengurangi penyalahgunaan endpoint.

| Jenis Rate Limiter | Batas |
|---|---|
| Global Rate Limiter | 100 request / 15 menit |
| Auth Rate Limiter | 5 request / 15 menit |

### Centralized Error Handling

Penanganan error dipusatkan melalui middleware agar respons error memiliki format yang konsisten.

Format respons error menggunakan properti:

- `status`
- `code`
- `message`
- `requestId`

Properti `details` dapat digunakan untuk informasi tambahan sesuai jenis error.

## 9. Pengujian Otomatis

Pengujian otomatis dilakukan menggunakan Node.js Test Runner dengan menjalankan:

```bash
npm test
```

Pengujian mencakup enam file berikut:

| File Pengujian | Fokus Pengujian |
|---|---|
| `auth.test.ts` | Registrasi dan autentikasi |
| `buku.test.ts` | Endpoint dan operasi data buku |
| `pengguna.test.ts` | Endpoint pengguna |
| `pinjaman.test.ts` | Endpoint peminjaman |
| `contract-determinism.test.ts` | Konsistensi kontrak dan determinisme |
| `openapi.test.ts` | Validasi dokumentasi OpenAPI |

### Hasil Pengujian

Berdasarkan hasil pengujian yang dijalankan:

| Keterangan | Hasil |
|---|---:|
| File pengujian | 6 |
| Total test | 42 |
| Test berhasil | 42 |
| Test gagal | 0 |

**Status: Seluruh 42 test berhasil dijalankan.**

### Pemeriksaan TypeScript

Untuk memeriksa kesesuaian tipe data dan mendeteksi kesalahan TypeScript, jalankan:

```bash
npm run typecheck
```

Hasil pemeriksaan: berhasil tanpa error TypeScript.

## 10. Demo Integrasi API Client

Project menyediakan file:

```text
openapi-client.ts
```

File tersebut digunakan sebagai bagian dari demo integrasi client dengan REST API berdasarkan dokumentasi OpenAPI.

Untuk menjalankan demo integrasi:

```bash
npm run client
```

Pastikan development server sudah berjalan sebelum menjalankan client agar request dapat diterima oleh API.

## 11. Daftar Perintah Project

| Perintah | Fungsi |
|---|---|
| `npm install` | Menginstal dependency |
| `npm run dev` | Menjalankan development server |
| `npm start` | Menjalankan server |
| `npm run client` | Menjalankan demo OpenAPI Client |
| `npm run typecheck` | Memeriksa TypeScript |
| `npm test` | Menjalankan test suite |
| `npm run test:legacy` | Menjalankan pengujian legacy |

## 12. Kesimpulan

Project Dokumentasi API dan Demo Integrasi Sistem Perpustakaan telah dilengkapi dokumentasi API berbasis OpenAPI 3.0.3 yang dapat diakses melalui Swagger UI.

Selain dokumentasi, aplikasi menerapkan autentikasi JWT, pengaturan hak akses pengguna, middleware keamanan, rate limiter, validasi request, serta centralized error handling.

Pengujian dilakukan melalui test suite otomatis dan pengujian endpoint secara langsung menggunakan Swagger UI. Hasil pengujian otomatis menunjukkan enam file pengujian dengan total 42 test berhasil, serta pemeriksaan TypeScript berjalan tanpa error.

Dengan adanya dokumentasi OpenAPI dan demo integrasi client, API diharapkan lebih mudah dipahami, diuji, dan diintegrasikan dengan aplikasi lain.