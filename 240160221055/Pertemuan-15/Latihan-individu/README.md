# Latihan Individu – Deployment dan Finalisasi Project

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B

---

## 1. Deskripsi Project

Project ini merupakan REST API untuk sistem informasi perpustakaan yang dikembangkan menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

API menyediakan fitur pengelolaan data buku, pengguna, autentikasi, serta transaksi peminjaman dan pengembalian buku.

Project ini juga menerapkan beberapa mekanisme keamanan, seperti JWT Authentication, Role-Based Access Control (RBAC), validasi input, Rate Limiting, Helmet, CORS, dan Centralized Error Handling.

Selain pengujian endpoint, project ini dilengkapi dokumentasi API menggunakan OpenAPI 3.0.3 dan Swagger UI. Pengujian dilakukan untuk memastikan dokumentasi dan contoh response sesuai dengan skema yang telah ditentukan.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JSON Web Token (JWT)
- Ajv dan ajv-formats
- YAML
- Helmet
- Express Rate Limit
- Better SQLite3

## 3. Persiapan dan Instalasi

Pastikan Node.js dan npm sudah terpasang pada komputer.

### 3.1 Instalasi Dependency

Jalankan perintah:

```bash
npm install
```

### 3.2 Konfigurasi Environment

Salin file `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi berikut:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="SECRET_ACAK_MILIK_SENDIRI"
JWT_EXPIRES_IN=15m
PORT=3000
CORS_ORIGIN="http://localhost:5173"
NODE_ENV=development
LOG_LEVEL=info
BATAS_TUTUP_MS=10000
```

Daftar variabel environment yang divalidasi oleh `bacaKonfigurasi` pada `src/config/env.ts`:

| Variabel | Wajib | Default | Aturan Validasi |
|---|---|---|---|
| `DATABASE_URL` | Ya | - | String non-kosong berawalan `file:` (menggunakan `file:./dev.db`) |
| `JWT_SECRET` | Ya | - | Minimal 16 karakter; tidak boleh nilai contoh pada `production` |
| `JWT_EXPIRES_IN` | Ya | - | Format durasi valid (`15m`, `1h`, `1d`, dll.) |
| `PORT` | Tidak | `3000` | Integer antara `1` dan `65535` |
| `NODE_ENV` | Tidak | `development` | Salah satu dari `development`, `production`, `test` |
| `LOG_LEVEL` | Tidak | `info` | Salah satu dari `debug`, `info`, `warn`, `error` |
| `CORS_ORIGIN` | Tidak | `http://localhost:5173` | Daftar origin `http`/`https` dipisah koma (mendukung alias `ALLOWED_ORIGINS`) |
| `BATAS_TUTUP_MS` | Tidak | `10000` | Integer positif (milidetik) untuk batas waktu *graceful shutdown* |

Pastikan `JWT_SECRET` memiliki panjang minimal 16 karakter. Seluruh error konfigurasi dilaporkan sekaligus oleh `bacaKonfigurasi`.

### 3.3 Migrasi Database

Jalankan perintah:

```bash
npx prisma migrate dev
```

Project menggunakan database SQLite dengan nama `dev.db` berdasarkan konfigurasi:

```env
DATABASE_URL="file:./dev.db"
```

### 3.4 Build dan Menjalankan Aplikasi

Mode development:

```bash
npm run dev
```

Build TypeScript ke folder `dist/`:

```bash
npm run build
```

Menjalankan server hasil build (`node dist/server.js`):

```bash
npm start
```

Menjalankan pemeriksaan kesiapan (*preflight*):

```bash
npm run preflight
```

Secara default, server berjalan pada:

```text
http://localhost:3000
```

Pemeriksaan kesehatan (*liveness* dan *readiness*) dapat dilakukan melalui:

```text
GET http://localhost:3000/health
GET http://localhost:3000/ready
```

## 4. Daftar Endpoint API

### 4.1 Autentikasi

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |

### 4.2 Pengelolaan Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Memperbarui data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

### 4.3 Pengelolaan Pengguna

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pengguna` | Menampilkan data pengguna |
| POST | `/pengguna` | Menambahkan pengguna |

### 4.4 Peminjaman Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pinjaman` | Menampilkan data peminjaman |
| POST | `/pinjaman` | Membuat transaksi peminjaman |
| PATCH | `/pinjaman/:id/kembali` | Mengembalikan buku |
| GET | `/staf/pinjaman` | Menampilkan data peminjaman melalui endpoint staf |

## 5. Fitur dan Validasi

Beberapa fitur yang diterapkan pada project ini meliputi:

1. Autentikasi menggunakan JWT.
2. Pembatasan akses berdasarkan role pengguna dan staf.
3. Password hashing menggunakan scrypt.
4. Pengelolaan data buku, pengguna, dan peminjaman.
5. Filter buku berdasarkan judul, penulis, dan stok.
6. Filter judul secara case-insensitive.
7. Validasi judul buku pada backend dengan panjang 3–100 karakter.
8. Validasi stok berupa bilangan bulat tidak negatif (stok boleh 0).
9. Field `penerbit` yang bersifat opsional.
10. Penghapusan buku melalui endpoint DELETE.
11. Penanganan error menggunakan HTTP status dan error code.
12. Dokumentasi API menggunakan OpenAPI dan Swagger UI.

## 6. Keamanan dan Ketahanan Aplikasi

Project menerapkan beberapa mekanisme keamanan dan ketahanan aplikasi:

- Helmet untuk pengamanan HTTP headers.
- CORS dengan daftar origin yang diizinkan.
- Rate Limiting untuk membatasi jumlah request.
- Batas ukuran request body sebesar 10 KB.
- Validasi environment sebelum aplikasi dijalankan.
- Centralized Error Handling.
- Request ID dan structured logging.
- Redaksi informasi sensitif pada log.
- Graceful Shutdown.
- Prisma ORM untuk pengelolaan query database.

## 7. Pengujian API

Pengujian dilakukan menggunakan Node.js Test Runner dengan perintah:

```bash
npm test
```

Perintah tersebut menjalankan dua file pengujian, yaitu `test-all.ts` dan `test-openapi.ts`.

Total terdapat 22 kasus pengujian yang terbagi menjadi 6 test suites.

### 7.1 Pengujian Endpoint API

File: `test-all.ts`

Terdapat 16 kasus pengujian yang mencakup beberapa bagian berikut.

**A. Health Check**

- Memastikan endpoint `/health` mengembalikan HTTP 200.
- Memastikan response memiliki header `X-Request-Id`.

**B. Autentikasi**

- Registrasi pengguna baru berhasil dengan HTTP 201.
- Registrasi email duplikat ditolak dengan HTTP 409 dan kode `CONFLICT`.
- Login menggunakan kredensial yang benar berhasil.
- Login dengan password salah ditolak dengan HTTP 401 dan kode `UNAUTHORIZED`.

**C. Endpoint Buku**

- Mengambil daftar buku dengan HTTP 200.
- Filter judul tidak membedakan huruf besar dan kecil.
- Mengembalikan HTTP 404 ketika buku tidak ditemukan.
- Menerima pembuatan buku dengan stok 0.
- Menolak judul sepanjang 101 karakter dengan HTTP 400.
- Menerima judul sepanjang tepat 100 karakter dengan HTTP 201.
- Menolak pembuatan buku oleh role pengguna dengan HTTP 403.
- Menghapus buku yang tersedia dengan HTTP 204.
- Mengembalikan HTTP 404 ketika buku yang akan dihapus tidak ditemukan.

**D. Endpoint Peminjaman**

- Berhasil meminjam buku yang tersedia dan mengembalikannya.
- Menolak peminjaman buku dengan stok 0 menggunakan HTTP 409 dan kode `CONFLICT`.

### 7.2 Pengujian Kontrak OpenAPI

File: `test-openapi.ts`

Terdapat 6 kasus pengujian yang disesuaikan dengan instruksi latihan.

**A. Menambahkan Field Opsional `penerbit`**

Field `penerbit` ditambahkan pada skema `BukuBaru` dan `Buku`.

Perubahan yang dilakukan:

- Menambahkan properti `penerbit` dengan tipe string.
- Menambahkan `nullable: true`.
- Tidak memasukkan `penerbit` ke dalam daftar `required`.
- Memperbarui contoh request dan response.
- Menyesuaikan validasi controller dan database Prisma.

Pengujian dilakukan untuk memastikan:

- Buku dengan penerbit dapat diterima.
- Buku tanpa penerbit tetap valid.
- Buku dengan penerbit bernilai `null` tetap valid.
- Penerbit dengan panjang yang tidak sesuai ditolak.

**B. Menambahkan Status 429 pada POST /api/buku**

Status HTTP 429 (*Too Many Requests*) ditambahkan pada dokumentasi endpoint `POST /api/buku`.

Contoh response:

```json
{
  "status": "error",
  "code": "TOO_MANY_REQUESTS",
  "message": "Terlalu banyak permintaan tulis. Coba lagi nanti.",
  "requestId": "550e8400-e29b-41d4-a716-446655440000"
}
```

Response menggunakan skema `ResponsError`.

Pengujian dilakukan untuk memastikan status 429 tercantum pada dokumentasi dan contoh response valid terhadap skema OpenAPI.

Catatan: pada implementasi aplikasi, rate limiter untuk operasi penulisan buku juga sudah tersedia dengan batas 20 request per 15 menit. Pengujian kontrak OpenAPI ini tidak menguji pemicu HTTP 429 secara langsung.

**C. Mengubah Contoh ResponsError Menjadi INTERNAL**

Contoh nilai `code` pada skema `ResponsError` diubah menjadi:

```yaml
code:
  type: string
  example: INTERNAL
```

Hasil pengujian menunjukkan bahwa contoh `ResponsError` tetap diterima oleh validator Ajv.

Hal ini terjadi karena properti `code` hanya menggunakan tipe data `string` dan tidak memiliki pembatasan `enum`.

Dengan demikian, nilai `INTERNAL` tetap diterima selama memenuhi ketentuan skema lainnya.

**D. Mengubah maxLength Judul Menjadi 50**

Batas maksimal panjang judul pada dokumentasi OpenAPI diubah menjadi 50 karakter.

Perubahan diterapkan pada:

- `BukuBaru`
- `Buku`
- `BukuUpdate`

Sementara itu, validasi backend masih menggunakan batas maksimal 100 karakter.

Pengujian menunjukkan:

- Contoh bawaan OpenAPI tetap valid.
- Judul sepanjang 60 karakter ditolak oleh kontrak OpenAPI.
- Backend masih mengizinkan judul sepanjang 100 karakter.

**Mengapa perubahan ini berbahaya?**

Terjadi ketidaksesuaian antara dokumentasi OpenAPI dan implementasi backend (*contract drift*).

Backend masih dapat menerima judul sepanjang 51–100 karakter, tetapi dokumentasi hanya mengizinkan maksimal 50 karakter.

Akibatnya, client yang mengikuti dokumentasi dapat menolak data yang sebenarnya masih dapat diterima oleh server.

Contoh bawaan tetap lulus karena panjang judul pada contoh tidak melebihi 50 karakter. Hal ini menunjukkan bahwa pengujian contoh saja belum cukup untuk membuktikan kesesuaian kontrak API.

**E. Menambahkan Dokumentasi DELETE /api/buku/{id}**

Dokumentasi endpoint berikut ditambahkan:

```text
DELETE /api/buku/{id}
```

Status response yang didokumentasikan:

| HTTP Status | Keterangan |
|---|---|
| 204 | Buku berhasil dihapus tanpa response body |
| 400 | ID buku tidak valid |
| 401 | Autentikasi gagal |
| 403 | Akses tidak diizinkan |
| 404 | Buku tidak ditemukan |

Endpoint DELETE juga sudah diimplementasikan pada aplikasi dan diuji melalui `test-all.ts`.

Pengujian OpenAPI memastikan dokumentasi memiliki status 204 dan 404.

**F. Pengujian Endpoint dan Response OpenAPI**

Pengujian tambahan dilakukan untuk memastikan:

- Endpoint `/openapi.json` dapat diakses.
- Swagger UI pada `/docs/` dapat diakses.
- Response HTTP POST, GET, dan DELETE sesuai dengan kontrak OpenAPI.

### 7.3 Pengujian npm run client Dua Kali

Pengujian dilakukan dengan menjalankan server terlebih dahulu, kemudian menjalankan perintah:

```bash
npm run client
```

Perintah dijalankan sebanyak dua kali tanpa menghentikan server.

Hasil pengujian:

| Indikator | Run 1 | Run 2 |
|---|---:|---:|
| GET /health | HTTP 200 | HTTP 200 |
| POST /auth/login | HTTP 200 | HTTP 200 |
| Jumlah buku awal | 1 | 2 |
| POST /api/buku | HTTP 201 | HTTP 201 |
| ID buku baru | 464 | 465 |
| Jumlah buku setelah POST | 2 | 3 |
| GET /api/buku/999999 | HTTP 404 | HTTP 404 |
| Validasi skema response | VALID | VALID |

**Analisis hasil:**

Kedua eksekusi menghasilkan status HTTP dan validasi skema OpenAPI yang konsisten.

Perbedaan hasil terjadi pada data yang bersifat dinamis:

- Request ID berubah pada setiap permintaan.
- Token JWT dibuat kembali ketika login.
- Jumlah buku awal pada Run 2 bertambah karena data dari Run 1 masih tersimpan.
- ID buku baru bertambah dari 464 menjadi 465.
- Jumlah buku setelah POST bertambah dari 2 menjadi 3.

Hal tersebut menunjukkan bahwa data hasil penambahan buku tetap tersimpan pada database yang digunakan.

Seluruh response pada kedua eksekusi dinyatakan valid terhadap `openapi.yaml`.

## 8. Hasil Akhir Pengujian

Pengujian akhir dilakukan menggunakan perintah:

```bash
npm run typecheck
npm test
```

Hasil `npm run typecheck`:

```text
tsc --noEmit
```

Pemeriksaan TypeScript selesai tanpa error.

Hasil `npm test`:

```text
tests 22
suites 6
pass 22
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 18773.5286
```

Ringkasan hasil:

| Keterangan | Hasil |
|---|---:|
| Total test | 22 |
| Test suites | 6 |
| PASS | 22 |
| FAIL | 0 |
| Cancelled | 0 |
| Skipped | 0 |
| Todo | 0 |

Berdasarkan hasil tersebut, seluruh pengujian berhasil dijalankan tanpa kegagalan.

## 9. Cara Menjalankan Pengujian

### 9.1 Pemeriksaan TypeScript

```bash
npm run typecheck
```

### 9.2 Menjalankan Seluruh Test

```bash
npm test
```

### 9.3 Build dan Menjalankan Server

```bash
npm run build
npm start
```

### 9.4 Menjalankan Preflight

```bash
npm run preflight
```

Untuk mode production (PowerShell / Bash):

```powershell
$env:NODE_ENV="production"; npm run preflight
```

```bash
NODE_ENV=production npm run preflight
```

### 9.5 Menjalankan OpenAPI Client

Pastikan server masih aktif, kemudian buka terminal baru:

```bash
npm run client
```

Jalankan dua kali untuk membandingkan hasilnya.

### 9.6 Mengakses Dokumentasi

Swagger UI:

```text
http://localhost:3000/docs/
```

OpenAPI JSON:

```text
http://localhost:3000/openapi.json
```

## 10. Struktur Project

```text
Latihan-individu/
├── dist/                      # Hasil kompilasi TypeScript (dist/server.js, dll.)
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── scripts/
│   └── preflight.ts           # Skrip preflight kesiapan aplikasi
├── src/
│   ├── config/
│   │   └── env.ts             # bacaKonfigurasi & validasi seluruh variabel env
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
│       └── shutdown.ts        # Graceful shutdown dengan BATAS_TUTUP_MS
├── app.ts
├── server.ts
├── client.ts
├── openapi-client.ts
├── openapi.yaml
├── test-all.ts
├── test-openapi.ts
├── test-all-tugas.ts
├── test-env.ts
├── prisma7.config.ts
├── tsconfig.json
├── tsconfig.build.json
├── package.json
├── package-lock.json
├── Dockerfile
├── compose.yaml
├── .dockerignore
├── .gitignore
├── .env.example
├── dev.db
└── README.md
```

## 11. Catatan Eksperimen Praktikum Deployment Readiness

Seluruh eksperimen menggunakan database `dev.db` (`DATABASE_URL="file:./dev.db"`).

### 11.1 Perbandingan `npm run preflight` Tanpa `NODE_ENV` vs `NODE_ENV=production`

Pengujian dilakukan dengan menjalankan preflight dalam dua kondisi environment.

**A. Tanpa `NODE_ENV`**

Perintah:

```powershell
Remove-Item Env:NODE_ENV -ErrorAction SilentlyContinue
npm run preflight
```

Hasil pengujian:

- Mode aplikasi menggunakan `development`.
- Pemeriksaan konfigurasi berhasil.
- Pemeriksaan JWT Secret berhasil.
- Artefak build `dist/server.js` tersedia.
- Dokumentasi OpenAPI 3.0.3 dengan 5 paths berhasil diperiksa.
- Koneksi database berhasil.
- Keluaran akhir: `[PREFLIGHT_OK]`.
- Exit code: **`0`**.

**B. Dengan `NODE_ENV=production`**

Perintah:

```powershell
$env:NODE_ENV="production"; npm run preflight
```

Hasil pengujian:

- Pemeriksaan konfigurasi berhasil.
- Pemeriksaan JWT Secret berhasil.
- Artefak build `dist/server.js` tersedia.
- Dokumentasi OpenAPI berhasil diperiksa.
- Koneksi database berhasil.
- Keluaran akhir: `[PREFLIGHT_OK]`.
- Exit code: **`0`**.

**Analisis hasil:**

Kedua pengujian berhasil karena artefak build tersedia dan konfigurasi environment memenuhi ketentuan.

Perbedaan utamanya terletak pada pemeriksaan mode production yang menerapkan persyaratan lebih ketat, termasuk validasi JWT Secret dan keberadaan hasil build.

### 11.2 Menghapus `dist/` dan Menjalankan `NODE_ENV=production npm run preflight`

Pengujian dilakukan dengan menghapus folder `dist/`:

```powershell
Remove-Item .\dist -Recurse -Force
```

Kemudian menjalankan:

```powershell
$env:NODE_ENV="production"; npm run preflight
```

Hasil pengujian menunjukkan:

- Pemeriksaan konfigurasi berhasil.
- Pemeriksaan JWT Secret berhasil.
- Pemeriksaan artefak build gagal karena `dist/server.js` tidak ditemukan.
- Pemeriksaan OpenAPI dan database tetap berhasil.
- Keluaran akhir: `[PREFLIGHT_FAILED]`.
- Exit code: **`1`**.

**Analisis hasil:**

Pada mode production, aplikasi dijalankan menggunakan hasil kompilasi JavaScript melalui `node dist/server.js` (`npm start`), bukan kompilasi langsung menggunakan `tsx`.

Jika `dist/server.js` tidak tersedia, aplikasi produksi tidak dapat dimulai. Oleh karena itu, preflight menolak proses startup sebelum aplikasi dijalankan.

Setelah pengamatan, folder `dist/` dibangun kembali menggunakan:

```powershell
npm run build
```

Build berhasil dan file `dist/server.js` tersedia kembali.

### 11.3 Menguji `PORT=70000` dan Mengembalikan Nilai

Pengujian dilakukan dengan mengubah nilai `PORT` menjadi `70000`:

```powershell
$env:PORT="70000"
npm run preflight
```

Hasil pengujian:

```text
============================================================
[ENV_CONFIG_ERROR] Konfigurasi environment tidak valid:
 - PORT harus berupa integer antara 1 dan 65535, diterima: '70000'
============================================================
```

Preflight berhenti dengan exit code `1` karena nilai port berada di luar rentang yang diperbolehkan.

Setelah pengujian, variabel environment sementara dihapus:

```powershell
Remove-Item Env:PORT
```

Nilai default port aplikasi kembali menggunakan `3000`.

### 11.4 Mengirim `SIGTERM` ke `node dist/server.js` Saat Request Sedang Diproses

Pengujian dilakukan terhadap `node dist/server.js` dengan `PORT=3099` dan `BATAS_TUTUP_MS=10000` sambil mengirim request `POST /auth/login` (yang menjalankan hashing `scrypt` selama sekitar 200 ms), kemudian memicu `SIGTERM` saat request masih berjalan.

Hasil log:

```text
{"timestamp":"2026-12-13T01:45:51.741Z","level":"info","message":"Server Sistem Perpustakaan berjalan di http://localhost:3099","context":{"port":3099,"nodeEnv":"development","logLevel":"info"}}
[TEST] Mengirim SIGTERM saat request masih diproses...
{"timestamp":"2026-12-13T01:45:52.308Z","level":"info","message":"Menerima sinyal SIGTERM, memulai penghentian terkendali (graceful shutdown)...","context":{"signal":"SIGTERM","batasTutupMs":10000}}
{"timestamp":"2026-12-13T01:45:52.374Z","level":"info","message":"HTTP Request Completed","context":{"requestId":"494414d5-8fd5-433f-b85b-7a2eb0c46b87","method":"POST","url":"/auth/login","statusCode":200,"durationMs":203,"ip":"::ffff:127.0.0.1","userAgent":"node"}}
[CLIENT] Response status=200
{"timestamp":"2026-12-13T01:45:55.389Z","level":"info","message":"Server HTTP berhasil ditutup (tidak menerima request baru)"}
{"timestamp":"2026-12-13T01:45:55.392Z","level":"info","message":"Koneksi database Prisma berhasil ditutup"}
{"timestamp":"2026-12-13T01:45:55.393Z","level":"info","message":"Penghentian terkendali selesai. Proses keluar dengan aman."}
```

Terlihat request `POST /auth/login` tetap diselesaikan hingga mengembalikan HTTP `200` sebelum server HTTP ditutup, koneksi Prisma diputus, dan proses keluar dengan aman.

Hasil ini menunjukkan bahwa graceful shutdown memberikan kesempatan kepada request yang sedang diproses untuk selesai sebelum server benar-benar berhenti.

### 11.5 Penambahan Variabel Baru `CORS_ORIGIN`

Variabel `CORS_ORIGIN` ditambahkan ke beberapa bagian project:

1. `bacaKonfigurasi` pada `src/config/env.ts`, termasuk validasi format origin `http://` atau `https://`, dipisah koma, tanpa trailing path, serta alias kompatibilitas `ALLOWED_ORIGINS`.
2. `.env.example` dan `.env` dengan nilai `CORS_ORIGIN="http://localhost:5173"`.
3. `app.ts` yang membaca `env.CORS_ORIGIN` untuk middleware CORS selektif.
4. `README.md` pada tabel daftar variabel environment.

Penambahan variabel ini membuat daftar origin yang diizinkan dapat dikonfigurasi melalui environment sehingga tidak perlu mengubah kode middleware ketika origin frontend berubah.

### 11.6 Docker Multi-Stage, `npm prune --omit=dev`, dan Eksperimen `BATAS_TUTUP_MS=1`

**A. Pengujian Docker Multi-Stage**

Pengujian dilakukan menggunakan Docker Desktop dengan Docker Engine yang berjalan melalui WSL 2.

Dua image dibuat menggunakan target yang tersedia pada `Dockerfile`.

Image sebelum prune:

```powershell
docker build --target before-prune -t perpustakaan:before-prune .
```

Image setelah prune:

```powershell
docker build --target after-prune -t perpustakaan:after-prune .
```

Pada target `before-prune`, image dibuat setelah instalasi dependensi, generate Prisma Client, dan proses build aplikasi.

Pada target `after-prune`, proses yang sama dilakukan, kemudian dilanjutkan dengan `npm prune --omit=dev` untuk menghapus dependensi development.

Kedua image diperiksa menggunakan:

```powershell
docker image ls perpustakaan
```

Hasil pengukuran:

| Image | Disk Usage | Content Size |
|---|---:|---:|
| `perpustakaan:before-prune` | 1.2 GB | 321 MB |
| `perpustakaan:after-prune` | 1.18 GB | 316 MB |

Berdasarkan kolom **Content Size**, terjadi pengurangan ukuran sebesar 5 MB setelah proses `npm prune --omit=dev`.

Perhitungan persentase pengurangan:

```text
(321 MB - 316 MB) / 321 MB × 100%
= 1,56%
```

Hasil tersebut menunjukkan bahwa penghapusan dependensi development berhasil mengurangi ukuran image sekitar 5 MB atau 1,56%.

Pengurangan relatif kecil karena sebagian besar ukuran image masih berasal dari dependensi runtime dan komponen lainnya.

**B. Eksperimen `BATAS_TUTUP_MS=1`**

Pengujian dilakukan dengan mengubah nilai `BATAS_TUTUP_MS` menjadi 1 milidetik melalui PowerShell:

```powershell
$env:BATAS_TUTUP_MS="1"
npm start
```

Kemudian server dihentikan menggunakan `Ctrl+C`.

Hasil log yang diamati:

```text
Menerima sinyal SIGINT, memulai penghentian terkendali (graceful shutdown)...
Server HTTP berhasil ditutup (tidak menerima request baru)
Koneksi database Prisma berhasil ditutup
Penghentian terkendali selesai. Proses keluar dengan aman.
```

Pada pengujian ini, server tetap berhasil menjalankan proses graceful shutdown. Tidak ditemukan log batas waktu terlampaui maupun forced shutdown.

Pengujian dilakukan tanpa request aktif yang masih diproses. Oleh karena itu, hasil tersebut belum membuktikan bagaimana server menangani request lambat ketika batas waktu shutdown hanya 1 milidetik.

Setelah pengujian, variabel environment sementara dihapus:

```powershell
Remove-Item Env:BATAS_TUTUP_MS
```

Nilai konfigurasi pada file `.env` tetap menggunakan `BATAS_TUTUP_MS=10000`.

**C. Risiko Jika `BATAS_TUTUP_MS` Terlalu Kecil**

Jika batas waktu graceful shutdown terlalu singkat, terdapat beberapa risiko ketika aplikasi masih menangani request yang membutuhkan waktu lama.

1. **Request terputus:** Request yang sedang diproses, seperti query database, upload file, atau hashing, berisiko tidak selesai sebelum server dihentikan.
2. **Respons gagal:** Klien dapat menerima kegagalan koneksi atau respons error apabila request terputus sebelum selesai.
3. **Operasi database terganggu:** Operasi tulis yang sedang berjalan berisiko tidak selesai sesuai alur yang diharapkan.
4. **Pembersihan sumber daya tidak optimal:** Proses penutupan koneksi database dan sumber daya lainnya dapat terganggu apabila batas waktu shutdown terlampaui.

Oleh karena itu, `BATAS_TUTUP_MS` perlu diberi nilai yang cukup agar server memiliki waktu menyelesaikan request yang sedang diproses dan menutup koneksi database dengan benar.

## 12. Kesimpulan

Berdasarkan implementasi dan hasil pengujian, project REST API Perpustakaan telah mencakup enam instruksi latihan dokumentasi dan pengujian OpenAPI.

Perubahan yang dilakukan meliputi penambahan field opsional `penerbit`, penambahan status 429 pada dokumentasi POST buku, perubahan contoh `ResponsError` menjadi `INTERNAL`, perubahan batas maksimal judul pada dokumentasi menjadi 50 karakter, pengujian OpenAPI Client sebanyak dua kali, serta penambahan dokumentasi endpoint DELETE dengan status 204 dan 404.

Pengujian juga menunjukkan pentingnya kesesuaian antara dokumentasi API dan implementasi backend, khususnya pada perbedaan batas panjang judul.

Pada pengujian akhir, seluruh 22 kasus pengujian berhasil dijalankan dengan 0 kegagalan. Pemeriksaan TypeScript juga selesai tanpa error.

Eksperimen deployment readiness menunjukkan bahwa preflight dapat memeriksa kesiapan aplikasi berdasarkan konfigurasi environment dan hasil build. Pengujian graceful shutdown juga memperlihatkan pentingnya memberikan waktu yang cukup bagi request aktif untuk selesai sebelum koneksi database ditutup.

Pengujian Docker menunjukkan bahwa penggunaan `npm prune --omit=dev` berhasil mengurangi Content Size image dari 321 MB menjadi 316 MB.

Dengan demikian, perubahan dokumentasi, validasi kontrak, pengujian API, serta eksperimen deployment readiness telah dilakukan sesuai dengan instruksi latihan.