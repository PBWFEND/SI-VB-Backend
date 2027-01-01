# BookSpace – API Manajemen Buku & Ketahanan Operasional (Pertemuan 12)

**240160221035**

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Pada **Pertemuan 12**, proyek dikembangkan dengan fokus pada **Ketahanan Operasional**: validasi konfigurasi *environment* saat *startup*, logging JSON terstruktur + redaksi data sensitif, pelacakan `X-Request-Id`, penanganan error terpusat, dan *graceful shutdown*.

## Deskripsi Project

BookSpace menyediakan fitur CRUD untuk data buku, autentikasi JWT & otorisasi berbasis *role* (dari pengembangan sebelumnya), serta lapisan ketahanan operasional agar aplikasi gagal secara terkendali, mudah diobservasi, dan aman saat terjadi insiden.

## Teknologi yang Digunakan

- Node.js
- Express.js (v5)
- TypeScript (`tsx`)
- Prisma ORM
- SQLite
- JSON Web Token (`jsonwebtoken`) & `bcryptjs` (fitur auth/RBAC)

## Struktur Project

```text
Pertemuan_12/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controller/
│   ├── lib/
│   │   └── prisma.ts
│   ├── middleware/
│   │   ├── error.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   └── request-id.middleware.ts
│   ├── routes/
│   ├── service/
│   ├── utils/
│   │   └── logger.ts
│   └── index.ts
├── bukti-testing/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Cara Menjalankan Project

### 1. Buka Folder Project

Buka PowerShell, kemudian jalankan perintah:

```powershell
Set-Location "D:\PRAK-BACKEND-RAHMA\SI-VB-Backend\240160221035\Tugas Ketahanan operasional\240160221035-Rahma-Nadya\Pertemuan_12"
```

### 2. Install Dependencies

```powershell
npm install
```

### 3. Siapkan File Environment

Pastikan `.env` tersedia (fallback PORT di env.ts aktif jika PORT kosong; pada pengujian lokal ini server aktif di port 3010 sesuai .env).

Cuplikan kode:

```env
DATABASE_URL="file:./dev.db"
PORT=3010
NODE_ENV="development"
```

### 4. Migrasi & Generate Prisma Client

```powershell
npx prisma migrate dev
npx prisma generate
```

### 5. Jalankan Server

Mode pengembangan (watch):

```powershell
npm run dev
```

Untuk pengujian sinyal penghentian (SIGINT) yang lebih jelas di Windows PowerShell:

```powershell
npx tsx src/index.ts
```

## Ringkasan Fitur Ketahanan Operasional

1. **Konfigurasi Fail-Fast (`src/config/env.ts`):** Memvalidasi nilai environment (seperti PORT) saat startup; nilai tidak valid langsung menghentikan proses.

2. **Request ID & Korelasi (`X-Request-Id`):** Setiap request mendapat ID unik yang dikembalikan pada header respons, disertakan di payload error, dan dicatat di log.

3. **Logging Terstruktur JSON + Redaksi (`src/utils/logger.ts`):** Log ditulis satu baris JSON (timestamp, level, requestId, method, path, status, durationMs).

4. **Error Handler Terpusat:** Memetakan AppError (misalnya 404 NOT_FOUND) dan error body parser (SyntaxError → 400 VALIDATION_ERROR) tanpa membocorkan stack trace mentah.

5. **Graceful Shutdown:** Menangkap SIGINT/SIGTERM, menutup HTTP server, dan memutus koneksi Prisma (`$disconnect()`) sebelum keluar.

## Daftar Endpoint Uji Inti

| Method | Endpoint | Skenario / Fokus | Status / Kode |
|---|---|---|---|
| GET | `/` | Health / root sukses & header X-Request-Id | 200 OK |
| GET | `/tidak-ada` | Rute tidak ditemukan | 404 Not Found (NOT_FOUND) |
| POST | `/api/buku` | Body JSON rusak (`{broken`) | 400 Bad Request (VALIDATION_ERROR) |
| GET | `/api/buku` | Daftar buku (sesuai routing aktif) | 200 OK / terproteksi |

## Script & Hasil Pengujian API

Pengujian dilakukan menggunakan `curl.exe` dan PowerShell.

| No. | Pengujian | Status / Hasil | Korelasi / Keterangan |
|---|---|---|---|
| 0 | Startup PORT=abc | Gagal cepat (fail-fast) | Validasi env.ts menghentikan proses |
| 1 | GET / | 200 OK | requestId: `40e53b22-f14c-4106-ad79-ffaafa38c65a` (10.97 ms) |
| 2 | GET /tidak-ada | 404 Not Found (NOT_FOUND) | requestId: `ed4ae4d7-aea4-4fd2-b751-6067b9f623a2` (26.69 ms) |
| 3 | POST /api/buku ({broken) | 400 Bad Request (VALIDATION_ERROR) | requestId: `eeadf131-1c97-4938-aebc-f5c912b7e23a` (290.95 ms) |
| 4 | Ctrl+C (SIGINT) via npx tsx src/index.ts | Keluar bersih | Log Sinyal penghentian diterima & Server berhenti dengan bersih |
| 5 | Log JSON & Redaksi Field Sensitif (Latihan Individu) | info & warn terstruktur | Verifikasi [REDACTED] untuk password / token / authorization |

### 0. Startup Gagal Cepat (PORT=abc)

**Bukti:** `00-invalid-port-startup.png`

**Hasil Pengujian:**

Proses berhenti saat startup dengan pesan validasi konfigurasi PORT (tidak melayani request dengan konfigurasi rusak).

### 1. GET Root & Cek X-Request-Id

**Bukti:** `01-get-root-200.png`

**PowerShell:**

```powershell
curl.exe -i http://localhost:3010/
```

**HTTP**

```http
HTTP/1.1 200 OK
X-Request-Id: 40e53b22-f14c-4106-ad79-ffaafa38c65a
Content-Type: application/json; charset=utf-8

{"message":"API BookSpace berjalan!"}
```

### 2. GET Endpoint Tidak Ditemukan (404)

**Bukti:** `02-get-not-found-404.png`

**PowerShell:**

```powershell
curl.exe -i http://localhost:3010/tidak-ada
```

**HTTP**

```http
HTTP/1.1 404 Not Found
X-Request-Id: ed4ae4d7-aea4-4fd2-b751-6067b9f623a2
Content-Type: application/json; charset=utf-8

{"success":false,"code":"NOT_FOUND","message":"Endpoint GET /tidak-ada tidak ditemukan","requestId":"ed4ae4d7-aea4-4fd2-b751-6067b9f623a2"}
```

### 3. POST Body JSON Rusak (400)

**Bukti:** `03-post-invalid-json-400.png`

**PowerShell:**

```powershell
curl.exe -i -X POST http://localhost:3010/api/buku -H "Content-Type: application/json" -d "{broken"
```

**HTTP**

```http
HTTP/1.1 400 Bad Request
X-Request-Id: eeadf131-1c97-4938-aebc-f5c912b7e23a
Content-Type: application/json; charset=utf-8

{"success":false,"code":"VALIDATION_ERROR","message":"Body JSON tidak valid","requestId":"eeadf131-1c97-4938-aebc-f5c912b7e23a"}
```

### 4. Graceful Shutdown (SIGINT)

**Bukti:** `04-graceful-shutdown-sigint.png`

**PowerShell:**

```powershell
npx tsx src/index.ts
# Tekan Ctrl+C
```

**Hasil Log:**

```json
{"timestamp":"2026-12-18T08:36:31.767Z","level":"info","message":"Server berjalan","port":3010,"env":"development"}
{"timestamp":"2026-12-18T08:36:36.753Z","level":"info","message":"Sinyal penghentian diterima","signal":"SIGINT"}
{"timestamp":"2026-12-18T08:36:36.756Z","level":"info","message":"Server berhenti dengan bersih","signal":"SIGINT"}
```

**Catatan:** Pada pengujian di Windows PowerShell menggunakan npm run dev (tsx watch), Ctrl+C menghentikan proses namun log sinyal penutup tidak selalu sempat tercetak sebelum prompt kembali; verifikasi akhir dilakukan dengan npx tsx src/index.ts.

### 5. Latihan Individu – Logging Terstruktur & Redaksi Field Sensitif

**Bukti:** `05-access-and-error-logs.png` (atau `05-latihan-redaksi-log.png` sesuai file di folder)

Cuplikan log akses & error terstruktur yang berkorelasi dengan requestId pengujian di atas:

```json
{"timestamp":"2026-12-18T08:30:12.177Z","level":"warn","message":"request ditolak","requestId":"ed4ae4d7-aea4-4fd2-b751-6067b9f623a2","method":"GET","path":"/tidak-ada","statusCode":404,"code":"NOT_FOUND","errorName":"AppError"}
{"timestamp":"2026-12-18T08:31:27.278Z","level":"warn","message":"request ditolak","requestId":"eeadf131-1c97-4938-aebc-f5c912b7e23a","method":"POST","path":"/api/buku","statusCode":400,"code":"VALIDATION_ERROR","errorName":"SyntaxError"}
```

Pada Latihan Individu (redaksi log), field sensitif seperti password, token, atau authorization dimasking menjadi [REDACTED] sebelum dicatat ke log agar kredensial tidak bocor ke penyimpanan log.

## Pengujian Persistensi

Data tetap tersimpan di SQLite melalui Prisma ORM setelah server dihentikan dan dijalankan kembali.

## Bukti Pengujian

Screenshot hasil pengujian disimpan dalam folder `bukti-testing/` (sesuaikan nama file poin 5 dengan file aktual yang kamu simpan):

```text
bukti-testing/
├── 00-invalid-port-startup.png
├── 01-get-root-200.png
├── 02-get-not-found-404.png
├── 03-post-invalid-json-400.png
├── 04-graceful-shutdown-sigint.png
└── 05-access-and-error-logs.png
```

## Penutup

Pada Pertemuan 12, BookSpace telah dilengkapi validasi konfigurasi fail-fast, korelasi X-Request-Id, logging JSON terstruktur dengan redaksi field sensitif, error handler terpusat, serta graceful shutdown untuk menjaga keandalan operasional API.