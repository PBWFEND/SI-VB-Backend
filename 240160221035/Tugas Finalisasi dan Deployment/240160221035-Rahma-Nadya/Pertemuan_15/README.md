# BookSpace â€“ Finalisasi dan Deployment (Pertemuan 15)

**240160221035**

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Pada Pertemuan 15, proyek difinalisasi agar siap dijalankan di lingkungan production dengan build TypeScript ke `dist/server.js`, validasi konfigurasi lingkungan terpusat (termasuk `CORS_ORIGIN`), endpoint `/health` dan `/ready`, penanganan `SIGTERM` dengan batas waktu penutupan, skrip preflight dengan exit code yang jelas, serta konfigurasi container multi-stage.

## Deskripsi Project

Cakupan finalisasi dan deployment pada Pertemuan 15 meliputi:

- Kompilasi TypeScript menghasilkan `dist/server.js` dan dapat dijalankan melalui `npm start`.
- Pembacaan dan validasi konfigurasi environment di `src/config/env.ts` (melaporkan seluruh masalah sekaligus lewat `KonfigurasiError`, penyamaran `DATABASE_URL` lewat `samarkanDatabaseUrl`, serta dukungan `CORS_ORIGIN` yang diselaraskan dengan `.env.example`).
- Ketersediaan endpoint `/health` (liveness) dan `/ready` (readiness).
- Penanganan sinyal `SIGTERM` dengan batas waktu penutupan (*graceful shutdown*).
- Kelengkapan `.env.example`, `.gitignore`, `.dockerignore`, `Dockerfile` multi-stage, dan `compose.yaml`.
- Skrip preflight dengan exit code yang sesuai untuk kebutuhan CI/CD maupun pemeriksaan lokal.

## Teknologi yang Digunakan

- Node.js (`node --test`)
- Express.js (v5)
- TypeScript (`tsc`, `tsx`)
- Prisma ORM (`@prisma/client`, `@prisma/adapter-better-sqlite3`)
- SQLite
- Docker & Docker Compose (`Dockerfile` multi-stage, `compose.yaml`, `.dockerignore`)
- JSON Web Token (`jsonwebtoken`) & `bcryptjs` (fitur auth/RBAC)

## Struktur Project

```text
Pertemuan_15/
â”œâ”€â”€ prisma/
â”‚   â”œâ”€â”€ migrations/
â”‚   â””â”€â”€ schema.prisma
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â””â”€â”€ env.ts
â”‚   â”œâ”€â”€ controller/
â”‚   â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ errors/
â”‚   â”œâ”€â”€ lib/
â”‚   â”œâ”€â”€ logger/
â”‚   â”œâ”€â”€ middleware/
â”‚   â”œâ”€â”€ routes/
â”‚   â”œâ”€â”€ validation/
â”‚   â”œâ”€â”€ app.ts
â”‚   â””â”€â”€ server.ts
â”œâ”€â”€ tests/
â”‚   â”œâ”€â”€ integration/
â”‚   â”‚   â””â”€â”€ buku.test.ts
â”‚   â””â”€â”€ unit/
â”‚       â””â”€â”€ validasi.test.ts
â”œâ”€â”€ Latihan Individu dan Tugas/
â”‚   â””â”€â”€ bukti-testing/
â”œâ”€â”€ .dockerignore
â”œâ”€â”€ .env.example
â”œâ”€â”€ .gitignore
â”œâ”€â”€ compose.yaml
â”œâ”€â”€ Dockerfile
â”œâ”€â”€ package.json
â”œâ”€â”€ tsconfig.json
â””â”€â”€ README.md
```

## Cara Memasang, Menguji, Membangun, dan Menjalankan Project

### 1. Buka Folder Project

Buka PowerShell, kemudian jalankan perintah:

```powershell
Set-Location "D:\PRAK-BACKEND-RAHMA\SI-VB-Backend\240160221035\Tugas Finalisasi dan Deployment\240160221035-Rahma-Nadya\Pertemuan_15"
```

### 2. Memasang Dependencies

```powershell
npm ci
```

*(Untuk pengembangan lokal di luar CI/CD juga dapat menggunakan `npm install`.)*

### 3. Menyiapkan File Environment

Salin `.env.example` menjadi `.env` lalu sesuaikan nilainya sebelum menjalankan aplikasi:

```powershell
Copy-Item ".env.example" ".env"
```

### 4. Menguji Project

Jalankan unit test dan integration test:

```powershell
npm test
```

**Catatan:** Skenario terautentikasi pada `tests/integration/buku.test.ts` akan otomatis dilewati (`skipped`) apabila `TEST_AUTH_TOKEN` belum di-set.

### 5. Membangun Project (`dist/server.js`)

```powershell
npm run build
```

Pastikan berkas keluaran `dist\server.js` terbentuk:

```powershell
Test-Path "dist\server.js"
```

### 6. Menjalankan Project

Untuk menjalankan hasil build production:

```powershell
npm start
```

Untuk menjalankan preflight check (pastikan exit code sesuai sebelum/sesudah build):

```powershell
npm run preflight
$LASTEXITCODE
```

Untuk menjalankan menggunakan Docker / Compose:

```powershell
docker compose up --build -d
```

## Daftar Variabel Environment

| Variabel | Wajib | Default / Contoh | Keterangan |
|---|---|---|---|
| `NODE_ENV` | Ya (di production) | `development` | Lingkungan aplikasi: `development`, `test`, atau `production` |
| `PORT` | Tidak | `3015` | Port HTTP server (`1`â€“`65535`) |
| `LOG_LEVEL` | Tidak | `info` | Level log: `debug`, `info`, `warn`, atau `error` |
| `DATABASE_URL` | Ya (di production) | `""` (kosong di default) | Koneksi database; disamarkan saat dicetak lewat `samarkanDatabaseUrl` |
| `APP_VERSION` | Tidak | `1.0.0` | Versi aplikasi |
| `APP_NAME` | Tidak | `bookspace` | Nama aplikasi |
| `CORS_ORIGIN` | Tidak | `*` (contoh `.env.example`: `"http://localhost:3000,http://localhost:5173"`) | Daftar origin CORS yang diizinkan |

## Script & Hasil Pengujian

| No. | Pengujian | Status / Hasil | Keterangan |
|---|---|---|---|
| 1 | Preflight `NODE_ENV` vs `production` | Tercatat | Bukti awal preflight tersimpan di `bukti-testing/` |
| 2 | Preflight tanpa `dist` di `production` | Tercatat | Verifikasi gagal/exit code saat `dist/server.js` belum ada |
| 3 | Validasi `PORT=70000` | Tercatat | Ditolak oleh validasi konfigurasi |
| 4 | Graceful shutdown (`SIGTERM`) | Tercatat | Log server & cek `/health` saat penutupan |
| 5 | Penambahan `CORS_ORIGIN` di `env.ts` & `.env.example` | Lulus | `npm run build` lolos; `npm test` `8 pass, 0 fail, 5 skip` |
| 6 | Verifikasi akhir file & skrip finalisasi | Lulus | Cek `.gitignore`, `.dockerignore`, `Dockerfile`, `compose.yaml`, `/ready`, `npm start`, preflight |

## Detail Pengujian

### 1. Penambahan & Verifikasi `CORS_ORIGIN`

**Bukti:** `05-tambah-cors-origin-env.png`, `05-tambah-cors-origin-env.txt`

**PowerShell:**

```powershell
npm run build
Select-String -Path "src\config\env.ts",".env.example" -Pattern "CORS_ORIGIN|corsOrigin"
npm test
```

### 2. Pemeriksaan Kelengkapan File Deployment & Build

**PowerShell:**

```powershell
Get-ChildItem -Force -Name ".env.example",".gitignore",".dockerignore","Dockerfile","compose.yaml","package.json"
Test-Path "dist\server.js"
```

### 3. Pemeriksaan Daftar Bukti Testing

**PowerShell:**

```powershell
Get-ChildItem -Path "Latihan Individu dan Tugas\bukti-testing" -Recurse -File | ForEach-Object { $_.FullName }
```

## Kuis Formatif

### 1. Mengapa proses production menjalankan `dist/server.js`, bukan `server.ts`?

`server.ts` masih berupa TypeScript mentah yang perlu dikompilasi dulu. Menjalankan `dist/server.js` membuat start-up lebih cepat, tidak bergantung pada transpiler runtime (seperti `tsx`), meminimalkan overhead memori/CPU, serta mencegah dev dependencies ikut tereksekusi di production.

### 2. Apa fungsi `rewriteRelativeImportExtensions` pada `tsconfig.build.json`?

Mengubah ekstensi relative import saat kompilasi menjadi ekstensi JS yang valid di output `dist/`, sehingga import tetap bisa di-resolve oleh Node.js di runtime tanpa mengubah kode sumber.

### 3. Mengapa seluruh masalah konfigurasi dicatat, bukan dilempar satu per satu?

Agar developer atau operator bisa melihat seluruh kesalahan environment sekaligus dalam satu kali run, bukan berulang kali restart hanya untuk menemukan satu error demi satu error.

### 4. Apa perbedaan liveness dan readiness beserta tindakan platform pada masing-masing?

Liveness (`/health`) mengecek apakah proses aplikasi masih hidup/responsif; jika gagal, platform akan me-restart container. Readiness (`/ready`) mengecek apakah aplikasi siap menerima traffic (misalnya dependensi/DB siap); jika gagal, platform mengeluarkan instance dari load balancer tanpa langsung me-restart proses.

### 5. Mengapa readiness mengembalikan `503`, bukan menutup proses?

Ketidaksiapan dependensi bisa bersifat sementara. Mengembalikan `503 Service Unavailable` memberi sinyal ke load balancer untuk menahan traffic sambil menunggu pulih, sedangkan menutup proses berisiko memicu restart loop.

### 6. Apa yang terjadi jika `SIGTERM` diterima tanpa penanganan?

Node.js menghentikan proses secara tiba-tiba sesuai perilaku default, sehingga request yang sedang berjalan bisa terputus di tengah dan koneksi/transaksi berisiko tidak tertutup dengan konsisten.

### 7. Mengapa `npm ci` dipakai pada `Dockerfile`, bukan `npm install`?

`npm ci` menginstal dependensi secara deterministik dari `package-lock.json`, lebih cepat di build/CI, dan gagal jika lockfile tidak sinkron dengan `package.json`.

### 8. Apa manfaat `USER node` pada tahap runtime?

Menerapkan prinsip least privilege (non-root), sehingga jika terjadi celah RCE, penyerang tidak langsung memperoleh akses root di dalam container.

### 9. Mengapa exit code preflight penting bagi pipeline?

Pipeline CI/CD dan skrip deployment bergantung pada exit code (`0` = sukses, non-zero = gagal) untuk menentukan apakah tahap berikutnya boleh lanjut atau harus dihentikan otomatis.

### 10. Mengapa `DATABASE_URL` disamarkan sebelum dicetak?

Karena `DATABASE_URL` dapat memuat kredensial sensitif (username, password, token). Menyamarkannya (seperti `samarkanDatabaseUrl`) mencegah kebocoran rahasia ke log atau stdout.

## Bukti Pengujian

Berkas bukti pengujian berada pada folder `Latihan Individu dan Tugas/bukti-testing/`:

```text
Latihan Individu dan Tugas/bukti-testing/
â”œâ”€â”€ 01-preflight-node-env-vs-production.txt
â”œâ”€â”€ 02-preflight-tanpa-dist-production.png
â”œâ”€â”€ 03-validasi-port-70000.png
â”œâ”€â”€ 04a-graceful-shutdown-server-log.png
â”œâ”€â”€ 04b-graceful-shutdown-invoke-health.png
â”œâ”€â”€ 05-tambah-cors-origin-env.png
â””â”€â”€ 05-tambah-cors.txt
```

## Penutup

Pada Pertemuan 15, BookSpace telah diperbarui dengan dukungan `CORS_ORIGIN` pada konfigurasi environment, terverifikasi build (`npm run build`) dan pengujian (`npm test`), terdokumentasi daftar variabel environment serta alur instalasi/build/run/deployment di `README.md`, dan memuat ringkasan kuis formatif.
