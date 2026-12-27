# Sistem Informasi Perpustakaan — Final Project Backend

## Identitas

| Informasi | Isi |
|:--|:--|
| Nama | Rasya Putri Ramadhani |
| NIM | 240160221055 |
| Kelas | [SI-VB] |
| Lokasi folder | `UAS/` pada branch `240160221055` |

## Ringkasan Project

- **Masalah yang ditangani:** Pengelolaan katalog buku, data anggota, dan pencatatan transaksi peminjaman/pengembalian buku secara manual rentan terhadap kesalahan pencatatan stok, pengembalian ganda, dan akses data yang tidak terkontrol.
- **Pengguna atau pihak yang dilayani:** Anggota perpustakaan (`pengguna`) dan petugas perpustakaan (`staf`).
- **Tujuan aplikasi:** Menyediakan REST API backend untuk mengelola buku, akun pengguna, autentikasi berbasis JWT, serta transaksi peminjaman dan pengembalian buku dengan kontrol stok atomik, validasi input, penanganan error konsisten, logging terstruktur, pengujian otomatis, dan dokumentasi OpenAPI.
- **Batasan project:** Belum mencakup perhitungan denda keterlambatan, batas maksimal pinjaman aktif per anggota, endpoint riwayat pinjaman pribadi khusus anggota (`GET /pinjaman/saya`), fitur *refresh token*/*revocation* JWT, reset password, paginasi daftar data, maupun antarmuka frontend.

## Tahap Pengembangan Project

- **Pertemuan 1–7 — Fondasi:** Membangun fondasi REST API menggunakan Node.js 22 (ESM), Express.js 5, dan TypeScript strict dengan pemisahan layer (`route → middleware → controller → service`). Data buku, pengguna, dan pinjaman disimpan di SQLite melalui Prisma ORM 7 (`@prisma/adapter-better-sqlite3`) lengkap dengan migration dan seed.
- **Pertemuan 8 — Mini project:** Implementasi awal REST API perpustakaan untuk operasi CRUD buku, manajemen pengguna dasar, serta pencatatan peminjaman dan pengembalian buku. Final project ini melanjutkan dan menyempurnakan use case perpustakaan tersebut.
- **Pertemuan 9–15 — Pengembangan:** Penambahan autentikasi JWT (`HS256`) dengan hashing password `scrypt` (`timingSafeEqual`), otorisasi berbasis role (`pengguna` dan `staf`), validasi input terpusat, error handling terpusat (`AppError` + pemetaan error Prisma), security headers (`helmet`), CORS selektif, batas ukuran payload `10kb`, rate limiting sesuai kontrak error, logging JSON terstruktur dengan `X-Request-Id` dan redaksi data sensitif, health & readiness check (`/health`, `/ready`), graceful shutdown, automated testing (termasuk pengujian migration & seed terisolasi serta transaksi konkuren), dan dokumentasi OpenAPI 3.0.3 / Swagger UI. Konfigurasi Docker (`Dockerfile` dan `compose.yaml`) disediakan sebagai eksperimen opsional.

## Fitur dan Teknologi

- **Fitur utama:**
  - Registrasi akun (`POST /auth/register`) dan login berbasis JWT (`POST /auth/login`).
  - Otorisasi berbasis role (`pengguna` dan `staf`).
  - CRUD katalog buku (`GET`, `POST`, `PATCH`, `DELETE /api/buku` beserta alias `/buku`) dengan filter `penulis` dan `stok` (`tersedia`/`habis`).
  - Manajemen pengguna oleh staf (`GET`, `POST /pengguna`) tanpa menampilkan `passwordHash`.
  - Transaksi peminjaman (`POST /pinjaman`) dan pengembalian (`PATCH /pinjaman/:id/kembali`) atomik yang aman terhadap request konkuren, serta daftar pinjaman staf (`GET /pinjaman` beserta alias `/staf/pinjaman`).
  - Pemeriksaan kesehatan aplikasi (`GET /health`, `GET /ready`), dokumentasi OpenAPI (`GET /openapi.json`, `GET /docs`), logging JSON terstruktur dengan `X-Request-Id`, dan rate limiting.
- **Teknologi:**
  - Runtime: **Node.js `v22.23.4`** (ESM) dan **npm `10.9.9`**
  - Framework HTTP: **Express.js `^5.3.0`**
  - Bahasa: **TypeScript `^6.0.3`** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
  - Database & ORM: **SQLite** via **`better-sqlite3` `12.11.1`**, **`@prisma/adapter-better-sqlite3` `^7.10.1`**, **`@prisma/client` `^7.10.0`**, dan **Prisma CLI `^7.10.0`** (dijalankan dengan `prisma7.config.ts`)
  - Autentikasi & keamanan: **`jsonwebtoken` `^9.0.3`** (`HS256`), Node `crypto.scrypt` + `timingSafeEqual`, **`helmet` `^8.3.0`**, **`express-rate-limit` `^8.7.5`**
  - Validasi: **Custom TypeScript validation helpers** (`src/middleware/validate.middleware.ts`) untuk validasi request API; **`ajv` `^8.20.0`** + **`ajv-formats` `^3.0.1`** untuk validasi kontrak skema OpenAPI *(project ini tidak menggunakan Zod)*
  - Dokumentasi API: **`swagger-ui-express` `^5.0.1`**, **`yaml` `^2.9.1`**
  - Utilitas & pengujian: **`dotenv` `^18.0.9`**, **`tsx` `^4.23.15`**, dan **`node:test`** + **`node:assert/strict`** bawaan Node.js 22
- **Prasyarat:** Node.js 22 dan npm. SQLite berbasis file sehingga tidak memerlukan server database terpisah. Docker Desktop hanya diperlukan jika ingin menjalankan eksperimen opsional dengan `Dockerfile` / `compose.yaml`.

## Menyiapkan dan Menjalankan Project

1. Pastikan prasyarat di atas sudah tersedia.
2. Pasang dependency:

   ```bash
   npm ci
   ```

3. Salin `.env.example` menjadi `.env`, lalu isi nilai lokal yang diperlukan. Jangan commit `.env`.

   ```bash
   cp .env.example .env
   ```

   *(Di PowerShell Windows: `Copy-Item .env.example .env`)*

   Untuk membuat `JWT_SECRET` acak minimal 32 byte:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Siapkan database dan data awal:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

   Data seed bersifat idempoten dan membuat 3 buku (*Laskar Pelangi*, *Bumi*, *Laut Bercerita*), 4 pengguna (1 akun `staf` yaitu `staf@test.com` dan 3 akun `pengguna` yaitu `andi@email.com`, `siti@email.com`, `budi@email.com` dengan seluruh password di-hash `scrypt`), 2 pinjaman aktif, dan 1 pinjaman selesai.

5. Jalankan pemeriksaan dan build:

   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

   Pemeriksaan kesiapan lingkungan opsional sebelum start:

   ```bash
   npm run preflight
   ```

6. Jalankan aplikasi:

   ```bash
   npm start
   ```

   *(Untuk mode pengembangan dengan hot reload: `npm run dev`. Untuk menguji kontrak OpenAPI terhadap server aktif: `npm run client`.)*

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| `DATABASE_URL` | URL database SQLite (contoh: `file:./dev.db`; wajib berawalan `file:`) | Ya |
| `JWT_SECRET` | Kunci penandatanganan token JWT minimal 16 karakter; nilai contoh bawaan ditolak pada mode `production` | Ya |
| `JWT_EXPIRES_IN` | Masa berlaku token JWT (format durasi valid, contoh: `15m`, `1h`, `1d`) | Ya |
| `PORT` | Port HTTP server (`1–65535`, default: `3000`) | Tidak |
| `CORS_ORIGIN` | Daftar origin `http`/`https` yang diizinkan (pisahkan dengan koma; contoh: `http://localhost:5173`) | Tidak |
| `NODE_ENV` | Mode runtime: `development`, `production`, atau `test` (default: `development`) | Tidak |
| `LOG_LEVEL` | Level logging JSON terstruktur: `debug`, `info`, `warn`, atau `error` (default: `info`) | Tidak |
| `BATAS_TUTUP_MS` | Batas waktu *graceful shutdown* dalam milidetik (integer positif, default: `10000`) | Tidak |
| `SEED_STAFF_PASSWORD` | Override opsional password akun staf saat menjalankan `npm run db:seed` | Tidak |
| `SEED_USER_PASSWORD` | Override opsional password akun anggota saat menjalankan `npm run db:seed` | Tidak |

Jangan cantumkan nilai secret pada tabel ini. Nilai lokal diatur pada `.env`, sedangkan `.env.example` berisi nama variabel dan contoh nonrahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| `GET` | `/health` | Publik | Liveness probe server | `200`, `429` |
| `GET` | `/ready` | Publik | Readiness probe server & koneksi SQLite | `200`, `503`, `429` |
| `GET` | `/openapi.json` | Publik | Mengambil spesifikasi OpenAPI 3.0.3 (JSON) | `200` |
| `GET` | `/docs` | Publik | Menampilkan Swagger UI interaktif | `200` |
| `POST` | `/auth/register` | Publik | Mendaftarkan akun baru (role default `pengguna`) | `201`, `400`, `409`, `413`, `429` |
| `POST` | `/auth/login` | Publik | Memeriksa kredensial dan memberikan JWT Bearer token | `200`, `400`, `401`, `413`, `429` |
| `GET` | `/api/buku` *(alias: `/buku`)* | `pengguna`, `staf` | Menampilkan daftar buku (filter `?penulis=&stok=tersedia\|habis`) | `200`, `400`, `401`, `403`, `429` |
| `GET` | `/api/buku/:id` *(alias: `/buku/:id`)* | `pengguna`, `staf` | Menampilkan detail satu buku berdasarkan ID | `200`, `400`, `401`, `403`, `404`, `429` |
| `POST` | `/api/buku` *(alias: `/buku`)* | `staf` | Menambahkan buku baru | `201`, `400`, `401`, `403`, `413`, `429` |
| `PATCH` | `/api/buku/:id` *(alias: `/buku/:id`)* | `staf` | Memperbarui sebagian/seluruh data buku | `200`, `400`, `401`, `403`, `404`, `413`, `429` |
| `DELETE` | `/api/buku/:id` *(alias: `/buku/:id`)* | `staf` | Menghapus buku (ditolak jika terikat riwayat pinjaman) | `200`, `400`, `401`, `403`, `404`, `409`, `429` |
| `GET` | `/pengguna` | `staf` | Menampilkan daftar pengguna tanpa `passwordHash` | `200`, `401`, `403`, `429` |
| `POST` | `/pengguna` | `staf` | Menambahkan data pengguna manual | `201`, `400`, `401`, `403`, `409`, `413`, `429` |
| `GET` | `/pinjaman` *(alias: `/staf/pinjaman`)* | `staf` | Menampilkan daftar transaksi pinjaman (filter `?status=aktif\|selesai`) | `200`, `400`, `401`, `403`, `429` |
| `POST` | `/pinjaman` | `pengguna`, `staf` | Mencatat peminjaman dan mengurangi stok buku secara atomik | `201`, `400`, `401`, `403`, `404`, `409`, `413`, `429` |
| `PATCH` | `/pinjaman/:id/kembali` | `staf` | Memproses pengembalian dan menambah stok buku secara atomik | `200`, `400`, `401`, `403`, `404`, `409`, `429` |

Dokumentasi API: [`openapi.yaml`](./openapi.yaml) dan Swagger UI pada `http://localhost:3000/docs` (spesifikasi mentah JSON pada `http://localhost:3000/openapi.json`).

## Struktur dan Arsitektur

Request dari client melewati middleware keamanan (`helmet`), pelacakan request (`requestTracker` untuk menghasilkan `X-Request-Id` dan mencatat log JSON terstruktur), pemeriksaan CORS, body parser (`express.json` dengan batas `10kb`), dan global rate limiter sebelum masuk ke Express Router. Route yang terlindungi menjalankan middleware `authenticateToken` (verifikasi JWT `HS256`) dan `authorizeRole` serta rate limiter khusus endpoint. Controller memvalidasi parameter/body dan memformat HTTP response, sedangkan service menjalankan logika bisnis, hashing password, serta transaksi atomik Prisma terhadap SQLite melalui `better-sqlite3`. Seluruh error diteruskan melalui `next(error)` ke `errorHandler` terpusat.

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Helmet, requestTracker (X-Request-Id),<br/>CORS, Body Parser (10kb), Rate Limiter"]
    RequestLog --> Router["Express Router<br/>(auth, buku, pengguna, pinjaman, staf)"]
    Router --> Middleware["Auth & Role Middleware<br/>(authenticateToken, authorizeRole)"]
    Middleware --> Controller["Controller<br/>(validasi input & HTTP response)"]
    Controller --> Service["Service<br/>(business logic & transaksi atomik)"]
    Service --> ORM["Prisma Client 7<br/>(adapter better-sqlite3)"]
    ORM --> Database[("SQLite Database")]
    Controller --> Success["JSON Success Response"]
    Controller -. error .-> ErrorHandler["Central errorHandler<br/>(AppError & Prisma mapping)"]
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["JSON Error Response<br/>(status, code, message, details, requestId)"]
```

## Pengujian

Pengujian otomatis menggunakan database terisolasi (`file:./test.db` untuk test integrasi API, serta database sementara di direktori temp OS untuk `tests/migration-seed.test.ts`), sehingga **tidak pernah menyentuh atau menghapus `dev.db`**.

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| `npm run typecheck` | Lulus (`tsc --noEmit`, exit code `0`) |
| `npm test` | **58 test lulus, 0 gagal** (8 suite: `migration-seed`, `auth`, `buku`, `pengguna`, `pinjaman`, `contract-determinism`, `openapi`, `readiness-config`) |
| `npm run build` | Lulus (`tsc -p tsconfig.build.json`, exit code `0`) |
| `npm run preflight` | Lulus (`[PREFLIGHT_OK]`, 5/5 `[PASS]`, `openapi.yaml` 3.0.3 valid dengan 12 path) |
| Migration & seed dari DB kosong (`tests/migration-seed.test.ts`) | Lulus (4/4): `prisma migrate deploy` pada file DB sementara baru, verifikasi kolom/index/foreign key, penegakan constraint SQLite, serta `prisma db seed` idempoten 2× dengan `passwordHash` format `scrypt` |
| Registrasi valid & email duplikat | `201 Created` (menyertakan `role: "pengguna"`, tanpa `passwordHash`) & `409 Conflict` (`CONFLICT`) |
| Login valid, password salah, email tidak terdaftar | `200 OK` (JWT `HS256`) & `401 Unauthorized` (`UNAUTHORIZED`) |
| Token dimanipulasi, kedaluwarsa, role tidak sah, skema non-Bearer | `401 Unauthorized` (`UNAUTHORIZED`) |
| Akses endpoint staf oleh role `pengguna` (`POST /api/buku`, `GET /pinjaman`, `PATCH /pinjaman/:id/kembali`, `POST /pengguna`) | `403 Forbidden` (`FORBIDDEN`) |
| Input tidak valid, JSON rusak, payload `> 10KB`, body bukan objek | `400 Bad Request` (`VALIDATION_ERROR`/`BAD_REQUEST`) & `413 Payload Too Large` |
| Peminjaman saat stok habis & pengembalian ganda | `409 Conflict` (`out_of_stock` / `already_returned`) |
| 5 request konkuren `POST /pinjaman` saat `stok = 1` | Tepat 1 `201 Created`, 4 `409 Conflict`, stok akhir `0` (tidak ada HTTP `500`) |
| 5 request konkuren `PATCH /pinjaman/:id/kembali` | Tepat 1 `200 OK`, 4 `409 Conflict`, stok bertambah tepat `1` (tidak ada HTTP `500`) |
| `DELETE /api/buku/:id` yang memiliki riwayat pinjaman | `409 Conflict` (`CONFLICT`) |
| `POST /pinjaman` dengan spoofing `penggunaId` di body | Mengabaikan body dan mencatat `penggunaId` sesuai JWT `sub` |
| Isolasi `dev.db` saat `npm test` (verifikasi hash SHA-256) | Lulus — hash `dev.db` identik sebelum dan sesudah `npm test` |
| `npm run test:legacy` (`test-all-tugas.ts`) | **21/21 lulus** pada `test.db` (tanpa hardcoded secret) |
| `docker compose config --quiet` | Lulus (exit code `0`, Docker Compose `v5.8.1`) |
| `docker compose up --build -d` | Berhasil — image berhasil dibangun, container `perpustakaan-uas-api` berstatus `healthy`, dan endpoint `/health` merespons `OK Server berjalan dengan baik` |

## Keamanan dan Keandalan

- **Validasi:** Seluruh endpoint memvalidasi bahwa `req.body` berupa objek JSON, memeriksa panjang/format string, rentang tahun (`1000–2100`), batas stok (`0–10000`), parameter query (`stok`, `penulis`, `status`), dan ID numerik positif ketat (`parsePositiveId`). Input tidak valid menghasilkan HTTP `400 VALIDATION_ERROR` beserta `details`.
- **Authentication/authorization:** Password di-hash menggunakan `crypto.scrypt` dengan salt acak 16 byte dan diverifikasi dengan `crypto.timingSafeEqual`. JWT ditandatangani dan diverifikasi dengan algoritma eksplisit `HS256`. Role `pengguna` hanya dapat membaca buku dan membuat peminjaman atas identitasnya sendiri (`sub`), sedangkan pengelolaan buku, pengguna, daftar pinjaman, dan pengembalian dibatasi khusus role `staf`.
- **Error handling dan logging:** Semua error operasional dan database (termasuk `P2002`, `P2003`, `P2025`, `P2034`) dipetakan ke format konsisten `{ status, code, message, details?, requestId }`. Stack trace disembunyikan pada mode `production` dan `test`. Logger JSON terstruktur (`src/utils/logger.ts`) mencatat `requestId`, status, durasi, dan meredaksi key sensitif (`password`, `passwordHash`, `token`, `secret`, `authorization`, dll.).
- **Health check:** `GET /health` memeriksa liveness server HTTP dan `GET /ready` memeriksa kesiapan server (tidak sedang shutdown) serta konektivitas SQLite (`SELECT 1`).
- **Rahasia:** `JWT_SECRET` dan konfigurasi sensitif hanya disimpan di `.env` lokal atau environment variable container. `.env` dan file database (`*.db`, `*.sqlite*`) diabaikan oleh `.gitignore`. Nilai placeholder `JWT_SECRET` ditolak saat `NODE_ENV=production`.
- **Rate limiting:** Diterapkan global (`100 req / 15 menit`) dan per kelompok endpoint (autentikasi ketat `5 req / 15 menit`, baca buku `60 req / 15 menit`, tulis buku `20 req / 15 menit`, pengguna/pinjaman/staf `30 req / 15 menit`). Respons `429` mengikuti kontrak `ResponsError` beserta `requestId`.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional dan project difokuskan berjalan secara lokal menggunakan SQLite. Repository menyediakan konfigurasi **Docker** opsional (`Dockerfile` multi-stage berbasis `node:22-slim` dengan user non-root `appuser`, serta `compose.yaml` dengan named volume persisten `perpustakaan_data:/app/data`):

```bash
# Pastikan file .env sudah berisi JWT_SECRET acak (bukan nilai contoh)
docker compose up --build -d

# Menghentikan container tanpa menghapus volume data
docker compose down
```

Pada tahap build Docker, `prisma migrate deploy` dijalankan ke `/app/prisma/initial.db` sehingga container baru dengan volume kosong otomatis memiliki skema SQLite hasil migration Prisma saat pertama kali dijalankan. Untuk pembaruan migration berikutnya pada volume yang sudah ada, migration perlu dijalankan secara eksplisit.

Referensi untuk eksperimen deployment online: [Render Free Web Service](https://render.com/docs/your-first-deploy) dan [Supabase Free PostgreSQL](https://supabase.com/pricing). Periksa batasan terbaru pada [Render Free](https://render.com/docs/free) dan [kebijakan jeda project Free Supabase](https://supabase.com/docs/guides/platform/free-project-pausing). Jika bermigrasi ke layanan hosting dengan filesystem sementara, gunakan database terkelola (seperti PostgreSQL), lalu sesuaikan provider Prisma, `DATABASE_URL`, dan migration sebelum menguji ulang. Layanan free tier hanya untuk pembelajaran; jangan menyimpan data penting atau rahasia di sana.

## Keputusan Teknis dan Retrospektif

- **Keputusan 1 — SQLite + Prisma ORM 7 (`@prisma/adapter-better-sqlite3`):**
  - *Alasan:* Memudahkan project dijalankan secara lokal tanpa menyiapkan server database terpisah, sekaligus tetap mendukung relasi, constraint `UNIQUE`/`FOREIGN KEY`, migration terstruktur, dan transaksi atomik.
  - *Konsekuensi / trade-off:* Cocok untuk beban single-node skala kecil–menengah. Migrasi ke PostgreSQL membutuhkan penyesuaian provider Prisma, migration, dan pengujian ulang. Selain itu, `npm audit --omit=dev` mencatat 4 temuan *high* transitif di bawah CLI `prisma` (`@prisma/config` → `effect` dan `mysql2`), yang hanya dapat hilang lewat upgrade mayor ke `prisma@8.0.1` (*breaking change*), padahal project ini tidak memakai MySQL sehingga versi `prisma@7.10.x` tetap dipertahankan.
- **Keputusan 2 — Mempertahankan validation helpers TypeScript + AJV (tanpa menambah Zod):**
  - *Alasan:* Project sudah memiliki helper validasi terpusat (`validate.middleware.ts`) yang eksplisit dan ringan, serta validator skema OpenAPI berbasis AJV untuk pengujian kontrak.
  - *Konsekuensi / trade-off:* Tidak ada duplikasi skema maupun penambahan dependensi baru; namun aturan validasi perlu disinkronkan secara disiplin antara `validate.middleware.ts`, controller, dan `openapi.yaml` (dijaga melalui test kontrak OpenAPI).
- **Keputusan 3 — Transaksi atomik `updateMany` bersyarat pada peminjaman dan pengembalian:**
  - *Alasan:* Mencegah *race condition* ketika beberapa request datang bersamaan dengan memastikan syarat `stok > 0` (saat meminjam) dan `tanggalKembali: null` (saat mengembalikan) diperiksa serta diperbarui dalam satu operasi database atomik di dalam `prisma.$transaction`.
  - *Konsekuensi / trade-off:* Konflik konkuren ditangani deterministik sebagai HTTP `409 CONFLICT`, bukan `500`. Karena `updateMany` tidak mengembalikan objek relasi, diperlukan satu query baca tambahan di dalam transaksi.
- **Keputusan 4 — Pemisahan total `dev.db`, `test.db`, dan DB sementara pengujian migration:**
  - *Alasan:* Mencegah automated test menghapus data development dan membuktikan bahwa migration + seed benar-benar bekerja dari database kosong, bukan sekadar `CREATE TABLE` manual di test helper.
  - *Konsekuensi / trade-off:* Test suite memerlukan waktu tambahan sekitar beberapa detik untuk menjalankan CLI `prisma migrate deploy` dan `prisma db seed` pada direktori temp OS, lalu membersihkannya kembali.
- **Keputusan 5 — Penguncian algoritma JWT `HS256` & validasi environment *fail-fast*:**
  - *Alasan:* Menghindari risiko *algorithm confusion* pada verifikasi token serta mencegah server berjalan dengan secret contoh/tidak valid pada mode `production`.
  - *Konsekuensi / trade-off:* Server menolak start jika file `.env` belum dikonfigurasi dengan benar atau jika `JWT_SECRET` di mode `production` masih memakai placeholder.
- **Kendala & keterbatasan yang tersisa:**
  - Rate limiter masih bersifat in-memory (belum terdistribusi dengan Redis).
  - Belum tersedia endpoint riwayat pinjaman pribadi anggota, aturan denda/batas pinjaman, paginasi, serta refresh token.
- **Perbaikan berikutnya:**
  - Menambahkan `GET /pinjaman/saya` khusus anggota untuk melihat riwayat pinjamannya sendiri.
  - Menambahkan batas maksimal pinjaman aktif, jatuh tempo, dan perhitungan denda.
  - Menambahkan paginasi pada endpoint daftar (`buku`, `pengguna`, `pinjaman`).
  - Memindahkan store rate limiter ke Redis bila aplikasi dijalankan multi-instance dan menambahkan pipeline CI (GitHub Actions) untuk `typecheck`, `test`, dan `build`.

## Penggunaan AI

AI digunakan sebagai asisten teknis selama proses audit dan membantu menjelaskan tahapan yang kurang dimengerti.