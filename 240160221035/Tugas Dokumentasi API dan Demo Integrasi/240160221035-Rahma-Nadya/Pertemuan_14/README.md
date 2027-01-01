# BookSpace – Dokumentasi API dan Demo Integrasi (Pertemuan 14)

**240160221035**

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Pada Pertemuan 14, proyek dilengkapi dokumentasi spesifikasi OpenAPI (`src/docs/openapi.ts`) beserta skema error standar dan demo client (`src/docs/client-demo.ts`) untuk memverifikasi kontrak endpoint, response status, `requestId`, serta konsistensi eksekusi berulang.

## Deskripsi Project

Dokumentasi API pada Pertemuan 14 mencakup spesifikasi OpenAPI untuk endpoint utama (`GET /api/buku`, `POST /api/buku`, `GET /api/buku/{id}`, `DELETE /api/buku/{id}`) lengkap dengan parameter, request body, skema error (`code` dan `requestId`), dan status response (`200`, `201`, `204`, `400`, `401`, `404`, `429`, `500`), serta demo client TypeScript yang dapat dijalankan langsung melalui `npm run client`.

## Teknologi yang Digunakan

- Node.js (`node --test`)
- Express.js (v5)
- TypeScript (`tsx`)
- Prisma ORM (`@prisma/client`, `@prisma/adapter-better-sqlite3`)
- SQLite
- OpenAPI Specification (file TypeScript `src/docs/openapi.ts`)
- JSON Web Token (`jsonwebtoken`) & `bcryptjs` (fitur auth/RBAC)

## Struktur Project

```text
Pertemuan_14/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controller/
│   ├── docs/
│   │   ├── openapi.ts
│   │   └── client-demo.ts
│   ├── errors/
│   │   └── error-handler.ts
│   ├── lib/
│   │   └── prisma.ts
│   ├── logger/
│   │   └── logger.ts
│   ├── middleware/
│   ├── routes/
│   ├── validation/
│   │   └── buku.validation.ts
│   └── index.ts
├── tests/
│   └── unit/
│       └── dokumen.test.ts
├── bukti-testing/
├── .env
├── package.json
├── tsconfig.json
└── README.md
```

## Cara Menjalankan Server, Dokumentasi, dan Client

### 1. Buka Folder Project

Buka PowerShell, kemudian jalankan perintah:

```powershell
Set-Location "D:\PRAK-BACKEND-RAHMA\SI-VB-Backend\240160221035\Tugas Dokumentasi API dan Demo Integrasi\240160221035-Rahma-Nadya\Pertemuan_14"
```

### 2. Install Dependencies

```powershell
npm install
```

### 3. Menjalankan Server

```powershell
npm run dev
```

**Catatan:** Port default diambil dari file `.env` (`PORT=3010`). Saat server aktif akan muncul log JSON `"message":"Server berjalan","port":3010`.

### 4. Melihat & Memeriksa Dokumentasi OpenAPI

Spesifikasi OpenAPI berada pada file `src/docs/openapi.ts` (mencakup definisi endpoint, parameter, request body, seluruh status response, serta `contohResponsError` dan skema `ResponsError`).

Untuk memverifikasi keberadaan poin spesifikasi dan validasi dokumen:

```powershell
npm run typecheck
node --test --import tsx tests/unit/dokumen.test.ts
```

### 5. Menjalankan Client Demo (`npm run client`)

Pastikan server sudah berjalan di Terminal 1 (PORT=3010), lalu buka Terminal 2 pada folder `Pertemuan_14` dan jalankan:

```powershell
$env:API_BASE_URL="http://localhost:3010"
npm run client
```

Untuk pengujian konsistensi eksekusi berulang (2x):

```powershell
$env:API_BASE_URL="http://localhost:3010"
& { "=== RUN 1 ==="; npm run client; "=== RUN 2 ==="; npm run client }
```

**Catatan:** Jika endpoint membutuhkan autentikasi dan `TEST_AUTH_TOKEN` belum di-set, client menerima respons 401 ("Token tidak ditemukan") secara konsisten dengan requestId unik pada setiap request.

## Cakupan Dokumentasi Endpoint & Skema Error

| Aspek / Endpoint | Detail Dokumentasi |
|---|---|
| `POST /api/buku` | Request body mencakup judul (maxLength: 50 di OpenAPI, 100 di validasi untuk deteksi drift), penulis, penerbit (opsional), stok (minimum: 0), serta respons 429 (ResponsError) |
| `DELETE /api/buku/{id}` | Blok delete: dengan status 204 (berhasil dihapus) dan 404 (ResponsError) |
| Skema `ResponsError` | Memuat success, code (VALIDATION_ERROR, NOT_FOUND, CONFLICT, INTERNAL), message, details, dan requestId (format: uuid) |
| `contohResponsError` | Menggunakan code: "INTERNAL" sebagai contoh respons kegagalan standar |

## Script & Hasil Pengujian

| No. | Pengujian | Status / Hasil | Keterangan |
|---|---|---|---|
| 1 | Poin 2, 4, 6 di `src/docs/openapi.ts` | Lengkap | Terverifikasi 429, maxLength: 50, delete:, 204, dan 404 |
| 2 | Poin 1 & 3 di `openapi.ts` & `buku.validation.ts` | Lengkap | Terverifikasi contohResponsError (INTERNAL) dan field opsional penerbit |
| 3 | Unit test dokumen (`dokumen.test.ts`) | Siap diverifikasi | Menguji skema OpenAPI dan kesesuaian terhadap validasi |
| 4 | `npm run client` 2x (server mati) | ECONNREFUSED | Port default 3014 tidak aktif saat server belum dinyalakan |
| 5 | `npm run client` 2x (server live PORT=3010) | Konsisten (401) | Run 1 & Run 2 sama-sama 401 ("Token tidak ditemukan") dengan requestId berbeda |
| 6 | Typecheck akhir (`npm run typecheck`) | Lulus | Verifikasi akhir tipe TypeScript |

## Detail Pengujian

### 1. Pemeriksaan OpenAPI (429, maxLength: 50, DELETE `/api/buku/{id}`)

**Bukti:** `latihan_02_04_06_cek_openapi.txt`

**PowerShell:**

```powershell
Select-String -Path "src\docs\openapi.ts" -Pattern "429|maxLength|delete:|204|404" -Context 0,1
```

### 2. Pemeriksaan `contohResponsError` (INTERNAL) & Validasi Penerbit

**Bukti:** `latihan_03_cek_error_dan_validasi.txt`

**PowerShell:**

```powershell
Select-String -Path "src\docs\openapi.ts" -Pattern "contohResponsError|INTERNAL" -Context 0,5
Select-String -Path "src\validation\buku.validation.ts" -Pattern "penerbit|judul" -Context 0,2
```

### 3. Unit Test Skema Dokumen

**Bukti:** `latihan_04_unit_test_internal_dan_drift.png`

**PowerShell:**

```powershell
node --test --import tsx tests/unit/dokumen.test.ts
```

### 4. Penambahan Script & Eksekusi `npm run client` 2x

**Bukti:** `latihan_05_npm_run_client_2x.png`, `latihan_05b_npm_run_client_2x_detail.txt`, dan `latihan_05c_npm_run_client_2x_live.txt`

**PowerShell:**

```powershell
$env:API_BASE_URL="http://localhost:3010"
& { "=== RUN 1 ==="; npm run client; "=== RUN 2 ==="; npm run client }
```

**Hasil Perbandingan Live (`http://localhost:3010`):**

| Aspek | RUN 1 | RUN 2 | Kesimpulan |
|---|---|---|---|
| timestamp | 2026-12-26T15:14:11.690Z | 2026-12-26T15:14:13.226Z | Berbeda (~1,5 detik kemudian) |
| status & error | 401 — "Token tidak ditemukan" | 401 — "Token tidak ditemukan" | Konsisten / deterministik |
| requestId (daftar) | `e130307a-f21c-4d27-a5ad-d085c6ed16e1` | `3f8df01b-51de-49b3-83bf-d8d349b92191` | Unik per request |
| requestId (detail) | `2cce546d-8f2f-48b6-b0e2-789a0eec62e1` | `2f0a93b1-a632-4aff-9858-b8776d9638f8` | Unik per request |

### 5. Typecheck Akhir

**Bukti:** `latihan_06_final_typecheck.png`

**PowerShell:**

```powershell
npm run typecheck
```

## Kuis Formatif

### 1. Apa perbedaan dokumentasi deskriptif dan kontrak API yang dipakai client?

Dokumentasi deskriptif bersifat naratif/penjelasan manusia tanpa jaminan keterikatan runtime, sedangkan kontrak API mendefinisikan aturan teknis yang terverifikasi (path, metode, parameter, skema, status code, dan error) sebagai acuan integrasi maupun pengujian.

### 2. Apa fungsi bagian components pada dokumen OpenAPI?

Menyimpan definisi yang dapat dipakai ulang (schemas, responses, parameters, securitySchemes) agar spesifikasi tidak duplikat dan konsisten antar-endpoint.

### 3. Mengapa parameter minStok bertipe string pada dokumen, padahal service memakainya sebagai angka?

Query string HTTP/URL selalu datang sebagai teks (string) sebelum di-parse; konversi ke angka (number) dan validasi batas terjadi di lapisan validasi/service.

### 4. Apa manfaat `$ref` ketika satu skema dipakai beberapa response?

Menghindari duplikasi (misalnya ResponsError), memudahkan pemeliharaan dari satu sumber, dan menjaga keseragaman struktur antar-status response.

### 5. Mengapa code lebih stabil daripada message sebagai acuan client?

code adalah identifier mesin yang semantiknya tetap, sedangkan message adalah teks manusia yang bisa berubah (typo, bahasa, atau penyempurnaan kalimat) tanpa mengubah jenis error.

### 6. Apa yang diperiksa test unit pada contoh skema?

Kesesuaian field wajib, tipe data, batas nilai/panjang, serta kelengkapan struktur error (code dan requestId) terhadap kontrak.

### 7. Mengapa client perlu memetakan `/api/buku/1` ke `/api/buku/{id}`?

Dokumen OpenAPI mengindeks path template (`/api/buku/{id}`), bukan ID runtime aktual (`/api/buku/1`), sehingga pemetaan diperlukan untuk mencocokkan definisi endpoint dan response.

### 8. Apa akibatnya jika dokumen dan implementasi menggunakan versi yang berbeda?

Terjadi contract/schema drift yang memicu payload ditolak, salah tafsir status/body, gagal validasi skema, atau ketergantungan pada kontrak yang sudah usang.

## Bukti Pengujian

Screenshot hasil pengujian disimpan dalam folder `bukti-testing/`:

```text
bukti-testing/
├── latihan_00_baseline_typecheck_dan_dokumen.png
├── latihan_02_04_06_cek_openapi.png
├── latihan_03_cek_error_dan_validasi.png
├── latihan_04_unit_test_internal_dan_drift.png
├── latihan_05_npm_run_client_2x.png
├── latihan_05b_npm_run_client_2x_detail.png
├── latihan_05c_npm_run_client_2x_live.png
└── latihan_06_final_typecheck.png
```

## Penutup

Pada Pertemuan 14, BookSpace telah dilengkapi dokumentasi OpenAPI untuk endpoint utama beserta skema error standar (code dan requestId), verifikasi unit test dokumen, demo client (npm run client) yang teruji konsisten terhadap server lokal di port 3010, serta catatan kuis formatif yang terdokumentasi di README.md.