# Tugas Finalisasi dan Deployment

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B

---

Proyek ini merupakan aplikasi backend Sistem Perpustakaan berbasis **Node.js, Express, TypeScript, Prisma ORM, dan SQLite**. Proyek dikembangkan dengan memperhatikan kesiapan aplikasi untuk dijalankan pada lingkungan production, mulai dari validasi konfigurasi environment, proses build TypeScript, pemeriksaan kesehatan server, graceful shutdown, hingga containerization menggunakan Docker.

## 1. Identitas Proyek

| Keterangan | Detail |
|---|---|
| Nama Proyek | Sistem Perpustakaan |
| Mata Kuliah | Sistem Informasi Berbasis Visual Basic (SI-VB) |
| Pertemuan | 15 |
| Tugas | Finalisasi dan Deployment |
| NIM | 240160221055 |
| Nama | Rasya Putri Ramadhani |
| Versi | 2.0.0 |
| Runtime | Node.js 22 |
| Framework | Express 5 |
| Bahasa | TypeScript |
| ORM | Prisma 7 |
| Database | SQLite |
| Container | Docker dan Docker Compose |

## 2. Deskripsi Proyek

Sistem Perpustakaan merupakan REST API untuk mengelola data pengguna, buku, autentikasi, serta transaksi peminjaman dan pengembalian buku.

Pada tahap finalisasi dan deployment, proyek dilengkapi dengan beberapa peningkatan, yaitu:

- Konfigurasi environment dengan validasi variabel dan pelaporan kesalahan secara bersamaan.
- Proses kompilasi TypeScript menjadi JavaScript menggunakan konfigurasi build khusus.
- Pemisahan endpoint health check dan readiness check.
- Graceful shutdown untuk menangani sinyal SIGINT dan SIGTERM.
- Preflight check sebelum aplikasi dijalankan.
- Dockerfile multi-stage untuk memisahkan proses build dan runtime.
- Docker Compose untuk menjalankan aplikasi dalam container.
- Pengujian otomatis untuk memastikan fungsi dan kontrak response API tetap berjalan dengan baik.

## 3. Struktur Folder Proyek

```text
Tugas Finalisasi dan Deployment/
│
├── dist/
│   ├── app.js
│   ├── server.js
│   └── ...
│
├── node_modules/
│
├── prisma/
│
├── scripts/
│   └── preflight.ts
│
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controllers/
│   ├── errors/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── utils/
│       ├── logger.ts
│       ├── openapi-validator.ts
│       └── shutdown.ts
│
├── tests/
│   ├── helpers/
│   ├── auth.test.ts
│   ├── buku.test.ts
│   ├── contract-determinism.test.ts
│   ├── openapi.test.ts
│   ├── pengguna.test.ts
│   ├── pinjaman.test.ts
│   └── readiness-config.test.ts
│
├── .dockerignore
├── .env
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── compose.yaml
├── Dockerfile
├── openapi-client.ts
├── openapi.yaml
├── package.json
├── package-lock.json
├── prisma7.config.ts
├── README.md
├── server.ts
├── test-all-tugas.ts
├── tsconfig.json
└── tsconfig.build.json
```

**Keterangan:**
- `src/config/` berisi konfigurasi dan validasi environment.
- `src/controllers/` berisi pengelolaan request dan response.
- `src/errors/` berisi penanganan error aplikasi.
- `src/middleware/` berisi middleware untuk kebutuhan API.
- `src/routes/` berisi definisi endpoint.
- `src/services/` berisi logika layanan aplikasi.
- `src/utils/` berisi utilitas, logger, validasi OpenAPI, dan graceful shutdown.
- `scripts/preflight.ts` menjalankan pemeriksaan kesiapan aplikasi.
- `tests/` berisi pengujian otomatis.
- `dist/` merupakan hasil kompilasi TypeScript.
- `Dockerfile` digunakan untuk membangun image Docker.
- `compose.yaml` digunakan untuk menjalankan aplikasi melalui Docker Compose.
- `openapi.yaml` berisi dokumentasi spesifikasi API.

Folder `node_modules/` dan `dist/` merupakan hasil instalasi dan build sehingga tidak perlu dimasukkan ke repository.

## 4. Persyaratan Sistem

Sebelum menjalankan proyek, pastikan perangkat telah memiliki:

- Node.js versi 22.
- npm.
- Git.
- Docker Desktop (jika ingin menjalankan aplikasi menggunakan Docker).

## 5. Instalasi dan Persiapan

### 5.1. Clone Repository

Clone repository terlebih dahulu, kemudian masuk ke direktori proyek.

```bash
git clone <URL_REPOSITORY>
```

Masuk ke folder proyek sesuai lokasi penyimpanan.

### 5.2. Instalasi Dependensi

Jalankan perintah:

```bash
npm install
```

Perintah tersebut digunakan untuk memasang seluruh dependensi yang dibutuhkan berdasarkan `package.json` dan `package-lock.json`.

### 5.3. Konfigurasi Environment

Buat file `.env` berdasarkan template `.env.example`.

Contoh konfigurasi:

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

Keterangan variabel environment:

| Variabel | Fungsi |
|---|---|
| `DATABASE_URL` | Menentukan lokasi database SQLite. |
| `JWT_SECRET` | Secret untuk proses penandatanganan token JWT. |
| `JWT_EXPIRES_IN` | Menentukan masa berlaku token JWT. |
| `PORT` | Menentukan port server. |
| `CORS_ORIGIN` | Menentukan origin yang diizinkan mengakses API. |
| `NODE_ENV` | Menentukan lingkungan aplikasi. |
| `LOG_LEVEL` | Menentukan tingkat detail log. |
| `BATAS_TUTUP_MS` | Menentukan batas waktu graceful shutdown dalam milidetik. |

**Catatan keamanan:**
- Gunakan `JWT_SECRET` milik sendiri dengan panjang minimal 16 karakter.
- Jangan menggunakan secret contoh untuk lingkungan production.
- File `.env` tidak boleh diunggah ke repository.
- Gunakan `.env.example` sebagai template konfigurasi tanpa menyimpan secret asli.

## 6. Menjalankan Aplikasi

### 6.1. Mode Development

Untuk menjalankan aplikasi dalam mode development:

```bash
npm run dev
```

Aplikasi dijalankan menggunakan `tsx watch` sehingga perubahan kode dapat dipantau selama proses pengembangan.

### 6.2. Type Checking

Untuk memeriksa kesalahan tipe TypeScript:

```bash
npm run typecheck
```

### 6.3. Build Production

Jalankan:

```bash
npm run build
```

Perintah tersebut mengompilasi kode TypeScript berdasarkan `tsconfig.build.json` ke dalam folder `dist/`.

Pastikan file hasil build tersedia:

```text
dist/server.js
```

### 6.4. Menjalankan Hasil Build

Setelah proses build berhasil, jalankan:

```bash
npm start
```

Perintah tersebut menjalankan aplikasi dari hasil kompilasi melalui `node dist/server.js`.

## 7. Validasi Environment dan Preflight Check

Aplikasi memiliki validasi konfigurasi environment pada `src/config/env.ts`.

Validasi dilakukan terhadap variabel:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `PORT`
- `NODE_ENV`
- `LOG_LEVEL`
- `CORS_ORIGIN`
- `BATAS_TUTUP_MS`

Jika terdapat beberapa konfigurasi yang tidak valid, aplikasi mengumpulkan dan melaporkan kesalahan tersebut sekaligus melalui `ENV_CONFIG_ERROR`.

Selain validasi environment, proyek memiliki preflight check melalui:

```bash
npm run preflight
```

Pemeriksaan meliputi:

1. Validasi konfigurasi environment.
2. Pemeriksaan panjang `JWT_SECRET`.
3. Pemeriksaan ketersediaan artefak build `dist/server.js`.
4. Validasi spesifikasi OpenAPI.
5. Pemeriksaan koneksi database.

Preflight check memberikan exit code `0` apabila seluruh pemeriksaan berhasil.

Pengujian juga dilakukan pada mode production dengan PowerShell:

```powershell
$env:NODE_ENV = "production"
npm run preflight
Remove-Item Env:NODE_ENV
```

## 8. Health Check dan Readiness Check

Aplikasi menyediakan dua endpoint untuk memeriksa kondisi server.

### 8.1. Health Check

Endpoint:

```http
GET /health
```

Digunakan untuk memeriksa apakah proses server masih berjalan.

Contoh response:

```json
{
  "status": "OK",
  "message": "Server berjalan dengan baik",
  "requestId": "request-id"
}
```

Status HTTP:

```http
200 OK
```

### 8.2. Readiness Check

Endpoint:

```http
GET /ready
```

Digunakan untuk memeriksa apakah aplikasi siap menerima trafik, termasuk memastikan koneksi database tersedia.

Contoh response:

```json
{
  "status": "READY",
  "message": "Server siap menerima trafik",
  "database": "connected",
  "requestId": "request-id"
}
```

Status HTTP ketika aplikasi siap:

```http
200 OK
```

Perbedaan keduanya:
- `/health` memeriksa kondisi proses server.
- `/ready` memeriksa kesiapan aplikasi beserta koneksi database.

## 9. Graceful Shutdown

Aplikasi memiliki mekanisme graceful shutdown melalui `src/utils/shutdown.ts`.

Mekanisme ini menangani sinyal:

- `SIGINT`
- `SIGTERM`

Ketika menerima sinyal penghentian, aplikasi akan:

1. Menerima sinyal penghentian.
2. Menghentikan penerimaan request baru dan menutup server HTTP.
3. Memutus koneksi database Prisma.
4. Mengakhiri proses aplikasi dengan aman.

Batas waktu penghentian dikendalikan melalui variabel `BATAS_TUTUP_MS`.

Pengujian graceful shutdown juga dilakukan menggunakan Docker Compose:

```bash
docker compose stop -t 15 api
```

Kemudian periksa status container dan log:

```bash
docker compose ps -a
docker compose logs --tail 30 api
```

Hasil pengujian menunjukkan container berakhir dengan `Exited (0)` dan log menampilkan proses penerimaan SIGTERM, penutupan server HTTP, pemutusan koneksi Prisma, serta penyelesaian graceful shutdown.

## 10. Dokumentasi API dengan OpenAPI

Dokumentasi API tersedia pada file:

```text
openapi.yaml
```

Dokumen menggunakan spesifikasi OpenAPI 3.0.3.

Endpoint dokumentasi yang tersedia:

| Endpoint | Keterangan |
|---|---|
| `/openapi.json` | Menampilkan dokumen OpenAPI dalam format JSON. |
| `/docs/` | Menampilkan dokumentasi API melalui Swagger UI. |

Dokumentasi mencakup informasi endpoint, struktur request, response, serta skema error API.

## 11. Pengujian Otomatis

Pengujian dilakukan menggunakan Node.js Test Runner melalui `tsx`.

Jalankan seluruh pengujian dengan:

```bash
npm test
```

Pengujian mencakup beberapa bagian berikut.

| File Pengujian | Fokus Pengujian |
|---|---|
| `auth.test.ts` | Registrasi dan login pengguna. |
| `buku.test.ts` | Pengelolaan data buku dan validasi akses. |
| `pengguna.test.ts` | Pengelolaan data pengguna. |
| `pinjaman.test.ts` | Peminjaman dan pengembalian buku. |
| `contract-determinism.test.ts` | Kontrak response, health check, dan determinisme pengujian. |
| `openapi.test.ts` | Struktur OpenAPI dan kesesuaian response API. |
| `readiness-config.test.ts` | Readiness check dan validasi konfigurasi environment. |

### Hasil Pengujian

Pengujian terakhir setelah perbaikan dependensi menghasilkan:

| Keterangan | Hasil |
|---|---:|
| Total test | 40 |
| Test berhasil | 40 |
| Test gagal | 0 |
| Test dibatalkan | 0 |
| Test dilewati | 0 |
| Total suite | 7 |

Status: **Seluruh 40 pengujian berhasil (PASS).**

### Pengujian Tambahan

Selain pengujian otomatis, dilakukan pemeriksaan:

```bash
npm run typecheck
```

Hasil: berhasil tanpa kesalahan TypeScript.

```bash
npm run build
```

Hasil: proses kompilasi berhasil dan menghasilkan `dist/server.js`.

```bash
npm run preflight
```

Hasil: seluruh pemeriksaan preflight berhasil pada mode development dan production.

## 12. Docker dan Docker Compose

Proyek menggunakan Docker untuk menjalankan aplikasi dalam lingkungan container.

### 12.1. Dockerfile

Dockerfile menggunakan pendekatan multi-stage build:

**Stage 1 – Builder**
- Menggunakan image `node:22-slim`.
- Memasang dependensi melalui `npm ci`.
- Menghasilkan Prisma Client.
- Mengompilasi TypeScript.
- Menghapus dependensi development menggunakan `npm prune --omit=dev`.

**Stage 2 – Runner**
- Menggunakan image `node:22-slim`.
- Menyalin hasil build dan dependensi production.
- Menjalankan aplikasi menggunakan user non-root.
- Menyediakan Docker health check.
- Menjalankan aplikasi melalui `node dist/server.js`.

### 12.2. Docker Compose

File `compose.yaml` digunakan untuk mengatur layanan API, termasuk:

- Build image dari Dockerfile.
- Pemetaan port host ke port container.
- Konfigurasi environment.
- Volume database SQLite.
- Health check.
- Restart policy.
- Batas waktu penghentian container melalui `stop_grace_period`.

### 12.3. Validasi Konfigurasi Docker Compose

Jalankan:

```bash
docker compose config --quiet
```

Perintah tersebut digunakan untuk memvalidasi konfigurasi Compose.

### 12.4. Build Docker Image

Jalankan:

```bash
docker compose build --no-cache
```

Perintah tersebut membangun image dari awal tanpa menggunakan cache build sebelumnya.

### 12.5. Menjalankan Container

Jalankan:

```bash
docker compose up -d
```

Periksa status container:

```bash
docker compose ps
```

Container dinyatakan siap ketika status health check menunjukkan:

```text
Up (healthy)
```

### 12.6. Pengujian Endpoint dalam Docker

Periksa health check:

```bash
curl.exe -i http://localhost:3000/health
```

Periksa readiness check:

```bash
curl.exe -i http://localhost:3000/ready
```

Hasil pengujian:
- `/health` menghasilkan HTTP 200 OK.
- `/ready` menghasilkan HTTP 200 OK.
- Database menunjukkan status `connected`.
- Container menunjukkan status `healthy`.

### 12.7. Pengujian Graceful Shutdown Docker

Jalankan:

```bash
docker compose stop -t 15 api
```

Periksa status:

```bash
docker compose ps -a
```

Periksa log:

```bash
docker compose logs --tail 30 api
```

Hasil pengujian menunjukkan:

```text
Menerima sinyal SIGTERM, memulai penghentian terkendali (graceful shutdown)...
Server HTTP berhasil ditutup (tidak menerima request baru)
Koneksi database Prisma berhasil ditutup
Penghentian terkendali selesai. Proses keluar dengan aman.
```

Container berakhir dengan status:

```text
Exited (0)
```

Setelah pengujian, container dapat dijalankan kembali:

```bash
docker compose up -d
```

## 13. Keamanan dan Pengelolaan Dependensi

Beberapa penerapan keamanan pada proyek meliputi:

- Penggunaan Helmet untuk pengaturan HTTP security headers.
- Pembatasan akses CORS berdasarkan konfigurasi origin.
- Penggunaan JWT untuk autentikasi.
- Validasi konfigurasi environment.
- Pembatasan request menggunakan rate limiting.
- Penggunaan user non-root pada Docker runtime.
- Pengecualian file sensitif dari repository melalui `.gitignore` dan `.dockerignore`.

### Hasil Pemeriksaan npm Audit

Pemeriksaan dilakukan menggunakan:

```bash
npm audit
```

Perbaikan otomatis yang tidak memerlukan perubahan versi utama dijalankan melalui:

```bash
npm audit fix
```

Kerentanan pada dependensi `cross-spawn` berhasil diperbaiki. Namun, hasil pemeriksaan terakhir masih menunjukkan 3 kerentanan tingkat tinggi pada dependensi transitif `effect` yang digunakan oleh `@prisma/config` dari Prisma 7.

Perbaikan otomatis yang ditawarkan npm memerlukan downgrade Prisma ke versi 6.12.0. Perubahan tersebut tidak diterapkan karena berpotensi memengaruhi kompatibilitas konfigurasi dan adapter Prisma yang digunakan proyek.

Oleh karena itu, Prisma 7 tetap dipertahankan. Setelah `npm audit fix`, pengujian otomatis, type checking, build, preflight, serta build dan pengujian Docker berhasil dijalankan kembali.

**Catatan:** hasil audit tersebut merupakan kondisi pada saat pemeriksaan tanggal 13 Desember 2026 dan perlu diperiksa kembali ketika ada pembaruan dependensi.

## 14. Pengelolaan File Git

File dan folder yang tidak perlu dimasukkan ke repository dikecualikan melalui `.gitignore`, antara lain:

```gitignore
node_modules/
dist/

.env
.env.*
!.env.example

*.db
*.db-journal
*.db-wal
*.db-shm

coverage/
```

File `.dockerignore` digunakan untuk mengecualikan file yang tidak diperlukan ketika membangun Docker image, seperti `node_modules`, `dist`, `.env`, database lokal, dan file pengujian.

Hal ini dilakukan agar repository tetap bersih dan informasi sensitif tidak ikut terunggah.

## 15. Ringkasan Hasil Finalisasi dan Deployment

Berdasarkan pengujian yang telah dilakukan, hasil finalisasi proyek adalah sebagai berikut:

| No. | Komponen | Hasil |
|---:|---|---|
| 1 | Build TypeScript | Berhasil |
| 2 | Artefak `dist/server.js` | Tersedia |
| 3 | Validasi environment | Berhasil |
| 4 | Pelaporan kesalahan konfigurasi | Berhasil |
| 5 | Health check `/health` | HTTP 200 |
| 6 | Readiness check `/ready` | HTTP 200, database connected |
| 7 | Graceful shutdown | Berhasil |
| 8 | Docker multi-stage build | Berhasil |
| 9 | Docker Compose | Berhasil |
| 10 | Docker health check | Healthy |
| 11 | Preflight development | Berhasil |
| 12 | Preflight production | Berhasil |
| 13 | Pengujian otomatis | 40/40 PASS |
| 14 | Type checking | Berhasil |

## 16. Kesimpulan

Tahap finalisasi dan deployment Sistem Perpustakaan telah dilakukan dengan menambahkan validasi environment, proses build production, health check, readiness check, graceful shutdown, preflight check, serta dukungan Docker dan Docker Compose.

Berdasarkan hasil pengujian, seluruh 40 test berhasil dijalankan, proses type checking dan build tidak menghasilkan kesalahan, preflight berhasil pada mode development dan production, serta aplikasi berhasil dijalankan dalam container Docker dengan status `healthy`.

Pengujian endpoint `/health` dan `/ready` menghasilkan HTTP 200. Pengujian graceful shutdown juga menunjukkan bahwa server HTTP dan koneksi database Prisma berhasil ditutup sebelum proses container berakhir dengan status `Exited (0)`.

Dengan demikian, proyek telah melalui proses finalisasi dan pengujian deployment sesuai fitur yang diterapkan. Catatan pemeriksaan dependensi tetap disertakan sebagai bagian dari evaluasi keamanan proyek.