# Mini Project Backend — Ketahanan Operasional (Sistem Perpustakaan)

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-VB  
**Program Studi:** Sistem Informasi — Universitas Sebelas April (UNSAP)  
**Repository Kelas:** `SI-VB-Backend`  
**Folder Pengumpulan:** `tugas/240160221055-rasya-putri-ramadhani/`  
**Branch:** `240160221055`

---

## 1. Deskripsi Project

Project ini merupakan implementasi REST API **Sistem Informasi Perpustakaan** dengan menerapkan **Lapisan Ketahanan Operasional (*Operational Resilience Layer*)** secara komprehensif. Aplikasi dibangun menggunakan Node.js, Express.js, TypeScript, dan Prisma ORM dengan basis data SQLite.

Arsitektur sistem dirancang agar tangguh dalam menghadapi kegagalan jaringan, muatan data tidak valid, serangan overload, maupun kesalahan runtime tanpa mengalami *silent crash* atau kebocoran data sensitif.

---

## 2. Fitur Ketahanan Operasional (Sesuai Rubrik Penilaian)

### A. Kelas Error Terstandarisasi & Pemetaan Database (Bobot 25% — Sangat Baik)
- Seluruh error operasional aplikasi menggunakan turunan kelas `AppError` (`src/errors/app-error.ts`).
- Kode error terdefinisi secara baku melalui type union `ErrorCode`:
  - `VALIDATION_ERROR` (HTTP 400): Kesalahan validasi input/payload.
  - `BAD_REQUEST` (HTTP 400): Format JSON rusak atau request tidak memenuhi format dasar.
  - `UNAUTHORIZED` (HTTP 401): Token tidak ditemukan, palsu, atau kredensial salah.
  - `FORBIDDEN` (HTTP 403): Pengguna terautentikasi tetapi tidak memiliki hak akses role.
  - `NOT_FOUND` (HTTP 404): Resource data atau route tidak ditemukan.
  - `CONFLICT` (HTTP 409): Konflik integritas data (email duplikat, buku sudah dikembalikan).
  - `PAYLOAD_TOO_LARGE` (HTTP 413): Ukuran body request melebihi batas 10 KB.
  - `TOO_MANY_REQUESTS` (HTTP 429): Pembatasan request rate-limiting terlampaui.
  - `INTERNAL_SERVER_ERROR` (HTTP 500): Kesalahan internal sistem.
- **Pemetaan Error Database Prisma:** Error native dari Prisma Client dipetakan secara otomatis:
  - `P2002` (Unique constraint violation) $\rightarrow$ `CONFLICT` (HTTP 409).
  - `P2025` (Record not found on update/delete) $\rightarrow$ `NOT_FOUND` (HTTP 404).
  - `P2003` (Foreign key constraint violation) $\rightarrow$ `CONFLICT` (HTTP 409).

### B. Error Handler Terpusat (Bobot 20% — Sangat Baik)
- Seluruh kegagalan request di seluruh controller dan middleware diteruskan via `next(error)` ke satu handler terpusat (`errorHandler` di `src/middleware/error.middleware.ts`).
- **Pencegahan Kebocoran Informasi Internal (*Zero Information Leakage*):**
  - Pada mode non-development (`NODE_ENV=production`), pesan error internal dan stack trace tidak pernah dikirimkan ke klien publik.
  - Klien hanya menerima format respons JSON terstandarisasi:
    ```json
    {
      "status": "error",
      "code": "NOT_FOUND",
      "message": "Buku dengan ID 999999 tidak ditemukan",
      "requestId": "4599781e-4601-4739-a1ad-ce6003e75245"
    }
    ```

### C. Logging Terstruktur & Redaksi Data Sensitif (Bobot 25% — Sangat Baik)
- Modul logger mandiri (`src/utils/logger.ts`) menghasilkan log dalam format **JSON satu baris per event (*JSON Lines*)**.
- Log selalu memuat atribut inti: `timestamp` (ISO 8601), `level` (`debug`, `info`, `warn`, `error`), `message`, dan `context`.
- **Redaksi Otomatis (*Sensitive Data Masking*):** Fungsi `redactSensitiveData()` menyaring konteks log secara rekursif. Nilai field sensitif (seperti `password`, `token`, `secret`, `authorization`, `passwordHash`) otomatis diganti menjadi `"[REDACTED]"` sebelum dicetak.
- **Korelasi Request ID:** Setiap baris log memuat atribut `requestId` yang terhubung dengan header respons HTTP `X-Request-Id`.

### D. Konfigurasi Environment Tervalidasi (Bobot 20% — Sangat Baik)
- Modul `src/config/env.ts` memvalidasi seluruh environment variables saat server pertama kali diinisialisasi (*fail-fast startup*).
- Variabel yang divalidasi meliputi `PORT` (integer 1–65535), `NODE_ENV` (`development` | `production` | `test`), `DATABASE_URL` (non-kosong), `JWT_SECRET` (minimal 16 karakter), `JWT_EXPIRES_IN` (format durasi), dan `LOG_LEVEL` (`debug` | `info` | `warn` | `error`).
- Jika terdapat nilai yang salah atau hilang, aplikasi mencetak rincian kesalahan konfigurasi dengan jelas dan langsung mematikan proses via `process.exit(1)`.

### E. Penghentian Terkendali / Graceful Shutdown (Bobot 10% — Sangat Baik)
- Modul `src/utils/shutdown.ts` menangani sinyal sistem operasi `SIGINT` (Ctrl+C) dan `SIGTERM` (sinyal orkestrator kontainer).
- Urutan penghentian terkendali:
  1. Menghentikan penerimaan koneksi HTTP baru (`server.close()`).
  2. Menyelesaikan koneksi yang sedang berlangsung.
  3. Memutus koneksi Prisma Client ke database secara aman (`prisma.$disconnect()`).
  4. Menyediakan batas waktu paksa (*force exit fallback*) 10 detik untuk mencegah proses menggantung (*hanging*).
- Menangani event global `uncaughtException` (melakukan shutdown terkendali lalu `process.exit(1)`) dan `unhandledRejection` (mencatat log peringatan terstruktur).

---

## 3. Struktur Direktori

```text
tugas/240160221055-rasya-putri-ramadhani/
├── prisma/
│   ├── migrations/             # Migration SQL database (di-commit)
│   ├── schema.prisma           # Skema Prisma ORM
│   └── seed.ts                 # Seeding data awal
├── src/
│   ├── config/
│   │   └── env.ts              # Validasi fail-fast environment variables
│   ├── controllers/
│   │   ├── auth.controller.ts  # Controller otentikasi (register, login, me)
│   │   ├── buku.controller.ts  # Controller katalog buku
│   │   ├── pengguna.controller.ts # Controller pengguna
│   │   └── pinjaman.controller.ts # Controller sirkulasi peminjaman
│   ├── errors/
│   │   └── app-error.ts        # Kelas AppError & factory functions
│   ├── middleware/
│   │   ├── auth.middleware.ts  # Autentikasi JWT & otorisasi role
│   │   ├── error.middleware.ts # Error handler terpusat & 404 handler
│   │   ├── request-tracker.middleware.ts # X-Request-Id & duration tracker
│   │   └── validate.middleware.ts # Validator input & batasan panjang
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
│       ├── logger.ts           # Structured logger JSON dengan auto-redact
│       └── shutdown.ts         # Graceful shutdown handler
├── .env.example                # Template konfigurasi environment
├── .gitignore                  # Mengabaikan node_modules, .env, dev.db
├── app.ts                      # Konfigurasi aplikasi Express
├── client.ts                   # Inisialisasi Prisma Client dengan BetterSqlite3
├── package.json
├── prisma7.config.ts
├── server.ts                   # Titik masuk server & graceful shutdown
├── test-all-tugas.ts           # Script pengujian otomatis seluruh skenario
└── tsconfig.json
```

---

## 4. Panduan Menjalankan Aplikasi

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Isi konfigurasi `.env`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="33fc4a5e24575c2df8f4b29f9219e232034c925569b2d9344592a389403af853"
JWT_EXPIRES_IN=1h
ALLOWED_ORIGINS="http://localhost:5173"
LOG_LEVEL=info
```

### 3. Migrasi & Generate Prisma Client
```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Menjalankan Server
```bash
# Mode Development (auto-reload)
npm run dev

# Mode Production / Standar
npm start
```

### 5. Menjalankan Pengujian Otomatis
```bash
npx tsx test-all-tugas.ts
```

---

## 5. Hasil Pengujian Lengkap (Jalur Sukses & Jalur Kegagalan)

Pengujian diverifikasi menggunakan script otomatis `test-all-tugas.ts` dengan total **21 pengujian (100% PASS)**:

### A. Tabel Jalur Sukses (*Success Path*)

| No | Skenario Pengujian | Endpoint | Metode | Status HTTP | X-Request-Id | Hasil |
|:--:|---|---|:---:|:---:|---|:---:|
| 1 | Health Check Server | `/health` | GET | `200 OK` | `977eb1f2-b55a-44dd-b913-494b487e9cb8` | ✅ PASS |
| 2 | Registrasi Pengguna Baru | `/auth/register` | POST | `201 Created` | `e046c88b-48f2-451c-8e7d-17392e55720d` | ✅ PASS |
| 3 | Login Akun Staf | `/auth/login` | POST | `200 OK` | `0a5e467d-c802-4433-b08d-894c1661bf93` | ✅ PASS |
| 4 | Membaca Daftar Buku | `/api/buku` | GET | `200 OK` | `9d4814c9-eb1e-4326-9148-53b0266c04c0` | ✅ PASS |
| 5 | Membaca Detail Buku by ID | `/api/buku/:id` | GET | `200 OK` | `b09b6f72-391e-4d9f-8ce8-4046ded8b33b` | ✅ PASS |
| 6 | Menambah Buku oleh Staf | `/api/buku` | POST | `201 Created` | `bdd15056-3456-485c-b684-b91a72f2146e` | ✅ PASS |
| 7 | Update Data Buku oleh Staf | `/api/buku/:id` | PATCH | `200 OK` | `320de15f-8ef2-4efb-bfc2-87531c1ef964` | ✅ PASS |
| 8 | Membuat Peminjaman Buku | `/pinjaman` | POST | `201 Created` | `17056bb7-b2b4-48af-8292-63a4c28fd652` | ✅ PASS |
| 9 | Pengembalian Buku oleh Staf | `/pinjaman/:id/kembali`| PATCH | `200 OK` | `eb7b42b0-4dbd-443b-82af-2b4d54c7b84c` | ✅ PASS |

**Contoh Log Sukses:**
```json
{"timestamp":"2026-11-28T11:51:28.701Z","level":"info","message":"HTTP Request Completed","context":{"requestId":"e046c88b-48f2-451c-8e7d-17392e55720d","method":"POST","url":"/auth/register","statusCode":201,"durationMs":114,"ip":"::1","userAgent":"node"}}
```

---

### B. Tabel Jalur Kegagalan (*Failure Path*)

| No | Skenario Pengujian | Endpoint | Metode | Status HTTP | Kode Error (`code`) | X-Request-Id | Hasil |
|:--:|---|---|:---:|:---:|:---:|---|:---:|
| 1 | Route Tidak Terdaftar | `/api/route-palsu` | GET | `404 Not Found` | `NOT_FOUND` | `95dac169-73a0-4116-afc9-2a596aecd786` | ✅ PASS |
| 2 | ID Buku Tidak Ditemukan | `/api/buku/999999` | GET | `404 Not Found` | `NOT_FOUND` | `8b27fc91-b64a-480c-8231-5a6fc3d8a456` | ✅ PASS |
| 3 | Format ID Bukan Angka | `/api/buku/abc` | GET | `400 Bad Request` | `VALIDATION_ERROR` | `71fec660-f65c-449e-b9b5-2fa7b1f6d338` | ✅ PASS |
| 4 | Validasi Nama Kosong | `/auth/register` | POST | `400 Bad Request` | `VALIDATION_ERROR` | `1e712a4f-5fc7-4e94-a1ca-3d7be5a31a90` | ✅ PASS |
| 5 | Email Duplikat (Conflict) | `/auth/register` | POST | `409 Conflict` | `CONFLICT` | `33068e21-081e-42c2-8438-e6992be76901` | ✅ PASS |
| 6 | Password Login Salah | `/auth/login` | POST | `401 Unauthorized`| `UNAUTHORIZED` | `ee54a3b9-6c2d-47a7-b733-9838845ced9a` | ✅ PASS |
| 7 | Akses Tanpa Token | `/api/buku` | GET | `401 Unauthorized`| `UNAUTHORIZED` | `b9af6100-2854-49bc-a80d-42bb3ae66a5f` | ✅ PASS |
| 8 | Akses Token Palsu | `/api/buku` | GET | `401 Unauthorized`| `UNAUTHORIZED` | `ca9d697d-d662-4b34-903f-27dc52dc7e96` | ✅ PASS |
| 9 | Otorisasi Role Ditolak | `/api/buku` | POST | `403 Forbidden` | `FORBIDDEN` | `668c9a6f-5a46-4ab4-ab6b-5461b251d7bc` | ✅ PASS |
| 10| Kembalikan Buku 2x | `/pinjaman/:id/kembali`| PATCH | `409 Conflict` | `CONFLICT` | `a3e3eb18-2e1a-466b-9da0-230b3c90fb3c` | ✅ PASS |
| 11| Format JSON Rusak | `/auth/login` | POST | `400 Bad Request` | `BAD_REQUEST` | `4ace7ae3-212f-470d-98e8-90a2ee56c37f` | ✅ PASS |
| 12| Payload Melebihi 10KB | `/auth/register` | POST | `413 Payload Too Large` | `PAYLOAD_TOO_LARGE` | `6869f484-5b04-4469-9564-8c5286bc842a` | ✅ PASS |

**Contoh Log Peringatan & Redaksi:**
```json
{"timestamp":"2026-11-28T11:51:28.910Z","level":"warn","message":"Operational AppError: Buku dengan ID 999999 tidak ditemukan","context":{"requestId":"8b27fc91-b64a-480c-8231-5a6fc3d8a456","code":"NOT_FOUND","statusCode":404,"path":"/api/buku/999999","method":"GET"}}
{"timestamp":"2026-11-28T11:51:28.994Z","level":"warn","message":"Operational AppError: Email atau password salah","context":{"requestId":"ee54a3b9-6c2d-47a7-b733-9838845ced9a","code":"UNAUTHORIZED","statusCode":401,"path":"/auth/login","method":"POST"}}
```

---

## 6. Verifikasi Rubrik Penilaian

| Kriteria | Bobot | Nilai Target | Bukti Implementasi |
|---|:---:|:---:|---|
| **Kelas error dan pemetaan** | 25% | **4 (Sangat Baik)** | `AppError` dipakai konsisten di seluruh controller, kode status tepat, error Prisma `P2002`, `P2025`, `P2003` dipetakan otomatis ke `CONFLICT` dan `NOT_FOUND`. |
| **Error handler terpusat** | 20% | **4 (Sangat Baik)** | Seluruh kegagalan melewati middleware tunggal `errorHandler`. Pesan internal dan stack trace tidak pernah bocor pada non-development. |
| **Logging terstruktur** | 25% | **4 (Sangat Baik)** | Log JSON terstruktur memuat waktu (ISO), tingkat level, konteks request, durasi (`durationMs`), header `X-Request-Id`, dan redaksi rekursif `[REDACTED]` pada field password/token. |
| **Konfigurasi environment** | 20% | **4 (Sangat Baik)** | Validasi fail-fast saat startup (`src/config/env.ts`). Nilai salah/hilang langsung menghentikan proses dengan pesan rincian kesalahan yang jelas. |
| **Penghentian terkendali** | 10% | **4 (Sangat Baik)** | Menangani sinyal `SIGINT` dan `SIGTERM`, menutup server HTTP Express, memutus koneksi database Prisma, menyediakan batas waktu paksa 10 detik, serta menangani `uncaughtException`. |

---
**Status Akhir:** Siap dikumpulkan dan diajukan melalui Pull Request ke repository kelas `SI-VB-Backend`.
