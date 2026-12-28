# API Peralatan Laboratorium - Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Lintang Azzahra Govarana |
| NIM | 240160221021 |
| Kelas | SI-VB |
| Lokasi folder | `240160221021/UAS/` pada branch `240160221021` |

## Ringkasan Project

- **Masalah yang ditangani:** data peralatan laboratorium (kode, kondisi, jumlah) perlu dicatat terpusat agar mudah dicari dan diperbarui.
- **Pengguna:** staf laboratorium (mengelola data) dan mahasiswa (melihat data).
- **Tujuan aplikasi:** menyediakan REST API untuk akun pengguna dan data peralatan laboratorium.
- **Batasan project:** belum ada peminjaman alat, pagination, refresh token, logout, maupun antarmuka web.

## Tahap Pengembangan Project

- **Pertemuan 1-7 (fondasi):** runtime Node.js, JavaScript modern, server HTTP, routing dan middleware Express, REST API, database SQLite dengan Prisma, serta pola route, controller, dan service.
- **Pertemuan 8 (mini project):** API peralatan laboratorium. Final project ini melanjutkannya.
- **Pertemuan 9-15 (pengembangan):** authentication JWT, authorization berbasis role, keamanan dan rate limit, error terpusat dan logging, testing, dokumentasi OpenAPI, serta konfigurasi, readiness, build, dan penghentian terkendali.

## Fitur dan Teknologi

- **Fitur:** register dan login, profil, daftar peralatan dengan filter, detail, tambah, ubah, hapus, health check, readiness check, dan dokumentasi API di `/docs`.
- **Teknologi:** Node.js, TypeScript, Express 5, Prisma ORM 7, SQLite (better-sqlite3 12), JSON Web Token, Helmet, CORS, express-rate-limit, node:test.
- **Prasyarat:** Node.js 22.12 atau lebih baru dan npm. Diuji pada Node.js 24.18.0 di Windows.

## Menyiapkan dan Menjalankan Project

Jalankan dari folder `240160221021/UAS`.

~~~powershell
npm ci
Copy-Item .env.example .env
node buat-secret.mjs
npx prisma migrate deploy
npm run typecheck
npm test
npm run build
npm start
~~~

Di macOS atau Linux, ganti `Copy-Item` dengan `cp`. Server berjalan di `http://localhost:3008`.

Akun baru selalu berperan `mahasiswa`. Untuk menjadikan akun yang sudah terdaftar sebagai staf, jalankan perintah berikut lalu login ulang:

~~~powershell
node --experimental-strip-types set-role.ts email@contoh.test staf
~~~

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `JWT_SECRET` | Kunci tanda tangan token, minimal 32 byte | Ya |
| `DATABASE_URL` | Lokasi berkas SQLite | Ya di production |
| `NODE_ENV` | development, test, atau production | Tidak |
| `PORT` | Port aplikasi (default 3008) | Tidak |
| `JWT_EXPIRES_IN` | Masa berlaku token (default 15m) | Tidak |
| `CORS_ORIGIN` | Origin yang diizinkan, dipisah koma | Tidak |
| `RATE_LIMIT_WINDOW_MS` | Jendela rate limit umum | Tidak |
| `RATE_LIMIT_MAX` | Batas request umum per jendela | Tidak |
| `RATE_LIMIT_AUTH_MAX` | Batas register dan login per menit | Tidak |
| `RATE_LIMIT_TULIS_MAX` | Batas tambah data per menit | Tidak |
| `LOG_LEVEL` | debug, info, warn, atau error | Tidak |
| `SHUTDOWN_TIMEOUT_MS` | Batas waktu penghentian server | Tidak |

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| GET | `/health` | Publik | Server hidup | 200 |
| GET | `/ready` | Publik | Database bisa dibaca | 200, 503 |
| POST | `/auth/register` | Publik | Buat akun | 201, 400, 409, 429 |
| POST | `/auth/login` | Publik | Login, menghasilkan token | 200, 400, 401, 429 |
| GET | `/auth/me` | Bearer token | Profil sendiri | 200, 401, 404 |
| GET | `/peralatan` | Bearer token | Daftar, filter `kondisi`, `nama`, `minJumlah` | 200, 400, 401 |
| GET | `/peralatan/:id` | Bearer token | Detail | 200, 400, 401, 404 |
| POST | `/peralatan` | staf | Tambah | 201, 400, 401, 403, 409, 429 |
| PATCH | `/peralatan/:id` | staf | Ubah sebagian | 200, 400, 401, 403, 404, 409 |
| DELETE | `/peralatan/:id` | staf | Hapus | 204, 400, 401, 403, 404 |

Dokumentasi API: [`docs/openapi.json`](./docs/openapi.json), atau buka `/docs` saat server berjalan. Perbarui berkas dengan `npm run docs:ekspor`.

## Struktur dan Arsitektur

~~~mermaid
flowchart LR
    Client --> Middleware["requestId, log, helmet, CORS, rate limit"]
    Middleware --> Router["Express Router"]
    Router --> Auth["auth dan role"]
    Auth --> Controller["Controller dan validasi"]
    Controller --> Service["Service"]
    Service --> Prisma["Prisma"]
    Prisma --> DB[("SQLite")]
    Controller -. error .-> Error["Error handler terpusat"]
~~~

| Lokasi | Isi |
|:--|:--|
| `app.ts`, `server.ts` | Susunan middleware, start dan shutdown |
| `src/routes`, `src/controller`, `src/service` | Route, controller, dan akses data |
| `src/validation`, `src/middleware`, `src/errors` | Validasi, keamanan, dan error |
| `src/config`, `src/logger`, `src/health`, `src/docs` | Konfigurasi, log, readiness, OpenAPI |
| `prisma/` | Skema dan migration |
| `tests/`, `scripts/` | Test otomatis dan skrip pemeriksaan |

## Pengujian

Dijalankan di Windows dengan Node.js 24.18.0 pada 28 Desember 2026.

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm run typecheck` | Lulus |
| `npm test` | 49 lulus, 0 gagal |
| `npm run build` | Lulus |
| `npm run uji:skenario` | SKENARIO LULUS (memakai hasil build) |
| Tambah data oleh staf | 201 |
| Data dibaca setelah server di-restart | 200 |
| Body tidak valid | 400 VALIDATION_ERROR |
| Kode duplikat | 409 CONFLICT |
| Tanpa token | 401 UNAUTHORIZED |
| Mahasiswa menambah data | 403 FORBIDDEN |
| Data yang sudah dihapus | 404 NOT_FOUND |

## Keamanan dan Keandalan

- **Validasi:** tipe dan batas nilai diperiksa, field tidak dikenal ditolak, body maksimal 100 kb.
- **Authentication/authorization:** password di-hash dengan scrypt, token JWT HS256, hanya role `staf` yang boleh mengubah data.
- **Error dan logging:** format `{ success, code, message, details, requestId }`, log JSON, header `X-Request-Id`, nilai sensitif disamarkan.
- **Health check:** `/health` untuk liveness dan `/ready` untuk database.
- **Rahasia:** disimpan di `.env` yang tidak di-commit.
- **Batasan diketahui:** `npm audit` pada 28 Desember 2026 melaporkan 5 kerentanan dependensi (4 high, 1 critical). Perbaikan penuh memerlukan upgrade mayor Prisma yang belum diuji. Rate limit disimpan di memori sehingga hilang saat restart.

## Deployment (Opsional)

Deployment online tidak dilakukan. `Dockerfile` dan `compose.yaml` disertakan sebagai eksperimen, tetapi belum diuji karena Docker tidak terpasang di komputer pengembangan.

## Keputusan Teknis dan Retrospektif

- **Keputusan:** SQLite dengan Prisma, dan better-sqlite3 versi 12.
- **Alasan:** tidak perlu server database. Versi 13 gagal dipasang dari nol di Windows tanpa Visual Studio, sedangkan versi 12 memakai binary siap pakai.
- **Konsekuensi atau batasan:** hanya cocok untuk satu instance aplikasi.
- **Perbaikan berikutnya:** upgrade Prisma, pagination, fitur peminjaman alat, dan refresh token.
