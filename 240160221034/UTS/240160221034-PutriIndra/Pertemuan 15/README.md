# Mini Project Backend — Deployment dan Finalisasi Project

## Praktikum Backend — Pertemuan 15

Project ini merupakan pengembangan REST API Sistem Perpustakaan menggunakan Express 5, TypeScript, Prisma ORM, dan SQLite. Pada Pertemuan 15, aplikasi dipersiapkan agar lebih siap digunakan pada lingkungan produksi melalui konfigurasi environment, proses build, health check, graceful shutdown, logging, Docker, dan preflight check.

## 1. Teknologi yang Digunakan

- Node.js 22.12 atau lebih baru
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- Docker dan Docker Compose
- Node.js Test Runner (`node:test`)

## 2. Fitur Aplikasi

- Menampilkan daftar buku.
- Menampilkan detail buku berdasarkan ID.
- Menambahkan data buku.
- Mengubah data buku.
- Menghapus data buku.
- Memeriksa kondisi aplikasi melalui endpoint `/health`.
- Memeriksa kesiapan aplikasi melalui endpoint `/ready`.
- Memvalidasi konfigurasi environment.
- Mencatat aktivitas aplikasi menggunakan JSON logger.
- Menghentikan server secara aman melalui SIGINT dan SIGTERM.

## 3. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi:

```env
NODE_ENV=development
PORT=3015
DATABASE_URL="file:./prisma/dev-pertemuan-15.db"
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:5173
```

Keterangan:

| Variabel | Fungsi |
|---|---|
| NODE_ENV | Menentukan lingkungan aplikasi |
| PORT | Menentukan port server |
| DATABASE_URL | Menentukan lokasi database |
| LOG_LEVEL | Menentukan tingkat pencatatan log |
| CORS_ORIGIN | Menentukan origin yang diizinkan |

Konfigurasi diperiksa sebelum aplikasi dijalankan. Jika terdapat beberapa kesalahan konfigurasi, aplikasi menampilkan seluruh kesalahan tersebut sekaligus.

File `.env` tidak boleh diunggah ke repository karena dapat berisi konfigurasi pribadi. Gunakan `.env.example` sebagai contoh.

## 4. Instalasi dan Menjalankan Project

### Langkah 1 — Install Dependencies

```bash
npm ci
```

### Langkah 2 — Generate Prisma Client

```bash
npm run prisma:generate
```

### Langkah 3 — Migrasi Database

```bash
npm run prisma:migrate
```

### Langkah 4 — Menjalankan Mode Development

```bash
npm run dev
```

### Langkah 5 — Build Aplikasi

```bash
npm run build
```

Hasil build tersedia pada `dist/server.js`.

### Langkah 6 — Menjalankan Hasil Build

```bash
npm start
```

Server secara default berjalan pada port `3015`.

## 5. Daftar Endpoint REST API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Informasi aplikasi |
| GET | `/health` | Memeriksa kondisi server |
| GET | `/ready` | Memeriksa kesiapan aplikasi |
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

## 6. Health Check dan Readiness Check

Aplikasi menyediakan dua endpoint pemeriksaan.

- `/health`: memeriksa apakah proses aplikasi masih berjalan. Pemeriksaan ini tidak bergantung pada database.
- `/ready`: memeriksa apakah aplikasi siap menerima request, termasuk kesiapan koneksi database.

Jika aplikasi belum siap, endpoint readiness dapat mengembalikan status HTTP 503.

## 7. Graceful Shutdown

Aplikasi menangani sinyal penghentian SIGINT dan SIGTERM.

Ketika menerima sinyal penghentian, aplikasi akan:

1. Mencatat sinyal yang diterima melalui logger.
2. Menghentikan penerimaan koneksi baru.
3. Menunggu proses yang sedang berjalan selesai.
4. Menghentikan aplikasi secara aman.
5. Menggunakan batas waktu penghentian agar proses tidak menunggu tanpa batas.

Pengujian handler SIGTERM dilakukan melalui simulasi event di dalam proses Node.js pada Windows. Log menunjukkan bahwa sinyal diterima dan server berhasil dihentikan dengan aman.

## 8. Docker dan Docker Compose

Project menyediakan:

- `Dockerfile` menggunakan multi-stage build.
- `.dockerignore` untuk mengecualikan file yang tidak diperlukan.
- `compose.yaml` untuk menjalankan layanan API.
- Named volume `data_perpustakaan` untuk menyimpan database agar tetap tersedia ketika container dibuat ulang.
- Health check container melalui endpoint `/health`.
- Migrasi database melalui `prisma migrate deploy` sebelum server dijalankan.

Perintah Docker yang dapat digunakan ketika Docker tersedia:

```bash
docker build -t perpustakaan-pertemuan-15 .
docker compose config
docker compose up -d
docker compose ps
```

Pengujian build dan runtime Docker belum dilakukan pada komputer ini karena Docker Desktop belum dapat dijalankan.

## 9. Preflight Check

Preflight digunakan untuk memeriksa kesiapan aplikasi sebelum dijalankan.

Pemeriksaan meliputi:

- Versi Node.js minimal 22.12.
- Kelengkapan konfigurasi environment.
- Ketersediaan `PORT` dan `DATABASE_URL`.
- Keberadaan hasil build `dist/server.js`.

Jalankan:

```bash
npm run preflight
```

Jika pemeriksaan berhasil, aplikasi menampilkan pesan `Preflight berhasil`. Jika terdapat kesalahan, proses akan memberikan exit code 1.

## 10. Menjalankan Pengujian

### A. Seluruh Test

```bash
npm test
```

### B. Pemeriksaan TypeScript

```bash
npm run typecheck
```

### C. Build

```bash
npm run build
```

### D. Preflight

```bash
npm run preflight
```

### E. Menjalankan Aplikasi Produksi

```bash
npm start
```

## 11. Hasil Pengujian

Pengujian dilakukan menggunakan Postman, terminal, dan Node.js Test Runner.

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Unit Testing | 8 berhasil |
| 2 | Integration Testing | 17 berhasil |
| 3 | TypeScript Typecheck | Berhasil |
| 4 | Build TypeScript | Berhasil |
| 5 | Preflight Development | Berhasil |
| 6 | Preflight Production | Berhasil |
| 7 | Health Check | HTTP 200 |
| 8 | Readiness Check | HTTP 200 |
| 9 | Validasi Environment | Seluruh kesalahan ditampilkan |
| 10 | Graceful Shutdown SIGTERM | Handler berhasil disimulasikan |

Hasil pengujian otomatis:

- Total test: 25
- Test berhasil: 25
- Test gagal: 0
- Test dilewati: 0

## 12. Struktur Folder

```text
Pertemuan 15/
├── prisma/
│   ├── migrations/
│   ├── generated/
│   └── schema.prisma
├── scripts/
│   └── preflight.ts
├── src/
│   ├── config/
│   ├── errors/
│   ├── logger/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── client/
├── tests/
│   ├── unit/
│   └── integration/
├── bukti-testing/
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── compose.yaml
├── package.json
├── prisma.config.ts
├── server.ts
├── tsconfig.json
└── tsconfig.build.json
```

## 13. Kesimpulan

Pada Pertemuan 15, REST API Sistem Perpustakaan dipersiapkan untuk lingkungan produksi melalui konfigurasi environment, build TypeScript, health check, readiness check, graceful shutdown, JSON logging, Docker, dan preflight check.

Berdasarkan pengujian yang telah dilakukan, seluruh 25 test otomatis berhasil dijalankan tanpa kegagalan. Pemeriksaan TypeScript, build, dan preflight juga berhasil.

Dengan penerapan tersebut, aplikasi memiliki struktur yang lebih siap untuk proses deployment dan pemeliharaan.