# BookSpace – Test Suite Endpoint Utama (Pertemuan 13)

**240160221035**

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Pada Pertemuan 13, proyek dilengkapi test suite otomatis menggunakan runner bawaan Node.js (`node --test --import tsx`) untuk memverifikasi validasi data, perilaku endpoint utama, kontrak kode error, serta konsistensi eksekusi berulang.

## Deskripsi Project

Test suite pada Pertemuan 13 mencakup unit test (validasi payload dan filter) serta integration test API (`GET /health`, `GET /api/buku`, `POST /api/buku`, `DELETE /api/buku/:id`) agar regresi pada aturan bisnis dan kontrak respons dapat terdeteksi lebih awal.

## Teknologi yang Digunakan

- Node.js (`node --test`)
- Express.js (v5)
- TypeScript (`tsx`)
- Prisma ORM
- SQLite
- JSON Web Token (`jsonwebtoken`) & `bcryptjs` (fitur auth/RBAC)

## Struktur Project

```text
Pertemuan_13/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controller/
│   ├── errors/
│   │   └── app-error.ts
│   ├── lib/
│   ├── middleware/
│   ├── routes/
│   ├── service/
│   ├── validation/
│   │   └── buku.validation.ts
│   └── index.ts
├── tests/
│   ├── unit/
│   │   └── validasi.test.ts
│   └── integration/
│       └── buku.test.ts
├── bukti-testing/
├── package.json
├── tsconfig.json
└── README.md
```

## Cara Menjalankan Project & Test

### 1. Buka Folder Project

Buka PowerShell, kemudian jalankan perintah:

```powershell
Set-Location "D:\PRAK-BACKEND-RAHMA\SI-VB-Backend\240160221035\Tugas Test Suite Endpoint Utama\240160221035-Rahma-Nadya\Pertemuan_13"
```

### 2. Install Dependencies

```powershell
npm install
```

### 3. Typecheck & Jalankan Test Suite

```powershell
npm run typecheck
npm test
```

### 4. Jalankan Skenario Terautentikasi (`TEST_AUTH_TOKEN`)

```powershell
$env:TEST_AUTH_TOKEN="<token_jwt_valid>"
npm test
Remove-Item Env:TEST_AUTH_TOKEN -ErrorAction SilentlyContinue
```

**Catatan:** Tanpa `TEST_AUTH_TOKEN`, skenario terautentikasi pada `tests/integration/buku.test.ts` ditandai `skipped`.

### 5. Pengujian Berulang (Idempoten / Konsistensi)

```powershell
npm test; npm test
```

## Cakupan Endpoint Utama & Skenario

| Endpoint | Kasus Positif (1) | Kasus Negatif (2) |
|---|---|---|
| `GET /api/buku` | `200` dengan auth (termasuk filter judul case-insensitive & minStok valid) | `401` tanpa token; validasi gagal / `400` untuk minStok non-numerik |
| `POST /api/buku` | Sukses dengan auth & payload valid (menerima `stok: 0`) | `401` tanpa token; `400` untuk payload tidak valid / judul 101 karakter |
| `DELETE /api/buku/:id` | `204` untuk ID valid dengan auth | `401` tanpa token; `404` untuk ID tidak ditemukan |

## Script & Hasil Pengujian

| No. | Pengujian | Status / Hasil | Keterangan |
|---|---|---|---|
| 1 | `DELETE /api/buku/:id` & skenario | Lulus | Verifikasi endpoint hapus & respons 204 / 404 |
| 2 | Filter judul case-insensitive & minStok | Lulus | Unit/filter sesuai ekspektasi |
| 3 | Kontrak kode error (`conflictError`) | Lulus | `message` diubah, `code` tetap → typecheck & npm test lulus |
| 4 | Judul 101 karakter | Lulus (400) | Ditolak oleh validasi panjang judul |
| 5a | Eksperimen negatif (stok > 0) | Gagal terarah | 7 pass, 1 fail saat batas stok diubah sementara |
| 5b | Pemulihan (stok >= 0) | Lulus | Kembali 8 pass, 0 fail |
| 6 | `npm test; npm test` | Konsisten | Run 1: 8 pass, 0 fail, 5 skipped (1717.3093 ms); Run 2: 8 pass, 0 fail, 5 skipped (1345.73 ms) |

## Detail Pengujian

### 1. Endpoint DELETE `/api/buku/:id` & Skenario

**Bukti:** `01-delete-buku-endpoint-dan-test.png`

**PowerShell:**

```powershell
npm run typecheck
npm test
```

### 2. Filter Judul Case-Insensitive & Validasi Filter

**Bukti:** `02-test-filter-case-insensitive.png`

**PowerShell:**

```powershell
node --test --import tsx tests/unit/validasi.test.ts
```

### 3. Pengujian Kontrak Kode Error (`conflictError`)

**Bukti:** `03-conflict-error-message-tetap-lulus.png`

**PowerShell:**

```powershell
npm run typecheck; npm test
```

**Hasil:** Mengubah teks message default pada `conflictError` di `src/errors/app-error.ts` tanpa mengubah `code` tidak mematahkan kontrak pengujian.

### 4. Validasi Batas Judul 101 Karakter

**Bukti:** `04-test-judul-101-karakter-400.png`

**PowerShell:**

```powershell
npm test
```

### 5. Eksperimen Batas Stok (05a Gagal Terarah & 05b Pemulihan)

**Bukti:** `05a-stok-lebih-dari-0-gagal.png` dan `05b-stok-kembali-normal-lulus.png`

**PowerShell:**

```powershell
# Setelah mengubah sementara stokMentah >= 0 menjadi stokMentah > 0 di src/validation/buku.validation.ts
npm test

# Setelah dikembalikan ke stokMentah >= 0
npm run typecheck; npm test
```

### 6. Pengulangan Test Suite (`npm test; npm test`)

**Bukti:** `06-npm-test-2x-perbandingan.png`

**PowerShell:**

```powershell
npm test; npm test
```

**Hasil Ringkas:**

| Metrik | Run 1 | Run 2 | Selisih |
|---|---:|---:|---:|
| Total test | 13 | 13 | 0 |
| Pass | 8 | 8 | 0 |
| Fail | 0 | 0 | 0 |
| Skipped | 5 | 5 | 0 |
| Durasi (`duration_ms`) | 1717.3093 ms | 1345.73 ms | -371.5793 ms |

## Postman Collection & Environment

Pengujian utama pada project ini menggunakan `node --test` (`npm test`). Jika kelompok memakai Postman, sertakan file koleksi dan environment (`.json`) di repository lalu cantumkan path-nya di bagian ini.

## Bukti Pengujian

Screenshot hasil pengujian disimpan dalam folder `bukti-testing/`:

```text
bukti-testing/
├── 01-delete-buku-endpoint-dan-test.png
├── 02-test-filter-case-insensitive.png
├── 03-conflict-error-message-tetap-lulus.png
├── 04-test-judul-101-karakter-400.png
├── 05a-stok-lebih-dari-0-gagal.png
├── 05b-stok-kembali-normal-lulus.png
└── 06-npm-test-2x-perbandingan.png
```

## Penutup

Pada Pertemuan 13, BookSpace telah memiliki test suite yang mencakup validasi data, skenario endpoint utama, verifikasi kontrak kode error, serta pengujian pengulangan yang konsisten dan terdokumentasi di README.md.