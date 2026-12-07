# TUGAS KETAHANAN OPERASIONAL MINI PROJECT

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Mata Kuliah:** Pemrograman Backend

---

## 1. Deskripsi Proyek

Proyek ini merupakan pengembangan Mini Project Sistem Informasi Perpustakaan berbasis REST API menggunakan Node.js, Express, TypeScript, dan Prisma ORM dengan database SQLite.

Pada tugas ini, proyek dikembangkan dengan menerapkan konsep ketahanan operasional (*Operational Resilience*) agar aplikasi dapat menangani kesalahan secara konsisten, menghasilkan log yang terstruktur, memvalidasi konfigurasi environment, serta melakukan penghentian server secara aman.

Beberapa fitur yang diterapkan meliputi:

- Penanganan error secara terpusat (*Centralized Error Handling*).
- Penggunaan `AppError` dengan kode error yang konsisten.
- Pemetaan error Prisma menjadi respons HTTP yang sesuai.
- Structured logging dalam format JSON.
- Redaksi informasi sensitif seperti password dan token pada log.
- Request ID menggunakan header `X-Request-Id`.
- Pencatatan durasi setiap request.
- Validasi konfigurasi environment.
- Graceful shutdown untuk menutup server dan koneksi database secara aman.

## 2. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Node.js | Runtime JavaScript |
| Express.js | Framework REST API |
| TypeScript | Bahasa pemrograman dengan tipe data |
| Prisma ORM | Pengelolaan database |
| SQLite | Database aplikasi |
| JWT | Autentikasi berbasis token |
| dotenv | Pengelolaan environment variable |
| tsx | Menjalankan TypeScript |
| PowerShell | Terminal pengujian |
| curl | Pengujian endpoint API |

## 3. Fitur yang Diimplementasikan

### A. Centralized Error Handling

Penanganan error dilakukan melalui satu middleware agar seluruh error memiliki format respons yang konsisten.

Kode error yang digunakan antara lain:

- `VALIDATION_ERROR`
- `BAD_REQUEST`
- `NOT_FOUND`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `CONFLICT`
- `PAYLOAD_TOO_LARGE`
- `INTERNAL_SERVER_ERROR`

Middleware juga menangani kesalahan JSON, payload yang terlalu besar, serta error dari Prisma.

### B. Prisma Error Mapping

Beberapa kode error Prisma dipetakan menjadi respons HTTP:

| Kode Prisma | Keterangan | HTTP Status |
|---|---|---|
| P2002 | Pelanggaran unique constraint | 409 Conflict |
| P2025 | Data tidak ditemukan | 404 Not Found |
| P2003 | Pelanggaran foreign key constraint | 409 Conflict |

### C. Structured Logging dan Redaction

Log menggunakan format JSON agar informasi lebih mudah dibaca dan dianalisis.

Informasi yang dicatat meliputi:

- Timestamp
- Level log
- Message
- Request ID
- HTTP method
- URL
- Status code
- Durasi request
- IP address
- User agent

Informasi sensitif seperti password dan token disamarkan menjadi `[REDACTED]` agar tidak ditampilkan secara langsung pada log.

### D. Request ID dan Request Duration

Setiap request memiliki identitas unik melalui `X-Request-Id`.

Selain itu, aplikasi mencatat durasi pemrosesan request menggunakan `durationMs`.

### E. Environment Validation

Aplikasi melakukan validasi terhadap konfigurasi environment sebelum dijalankan.

Konfigurasi yang divalidasi meliputi:

- `PORT`
- `NODE_ENV`
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `ALLOWED_ORIGINS`
- `LOG_LEVEL`

Jika konfigurasi tidak sesuai, aplikasi menampilkan pesan `ENV_CONFIG_ERROR`.

### F. Graceful Shutdown

Aplikasi menerapkan graceful shutdown untuk menangani sinyal penghentian seperti `SIGINT`.

Ketika server menerima sinyal tersebut, aplikasi akan:

1. Menghentikan penerimaan request baru.
2. Menutup server HTTP.
3. Memutus koneksi database Prisma.
4. Mengakhiri proses secara aman.

## 4. Struktur Proyek

Struktur utama proyek:

```text
Tugas Ketahanan Operasional/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   │   └── logger.ts
│   └── server.ts
├── .env
├── .env.example
├── .gitignore
├── package.json
├── prisma7.config.ts
├── server.ts
├── test-all-tugas.ts
└── README.md
```

*Catatan: Struktur di atas menggambarkan bagian utama proyek. Beberapa file lain dapat tersedia sesuai implementasi masing-masing fitur.*

## 5. Konfigurasi dan Instalasi

### A. Clone atau buka proyek

Buka folder proyek melalui terminal atau Visual Studio Code.

### B. Instal dependency

```bash
npm install
```

### C. Konfigurasi environment

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="isi_dengan_secret_yang_aman"
JWT_EXPIRES_IN=15m
ALLOWED_ORIGINS="http://localhost:5173"
LOG_LEVEL=info
```

**Catatan:** Nilai `JWT_SECRET` harus menggunakan secret yang kuat dan memenuhi ketentuan validasi aplikasi. Jangan membagikan file `.env` atau memasukkan secret asli ke repository.

### D. Generate Prisma Client

```bash
npx prisma generate
```

### E. Menjalankan aplikasi

Mode development:

```bash
npm run dev
```

Mode start:

```bash
npm start
```

Secara default, server berjalan pada:

```text
http://localhost:3000
```

## 6. Pengujian Aplikasi

Pengujian dilakukan menggunakan perintah `npm test` melalui terminal PowerShell.

Perintah yang dijalankan:

```bash
npm test
```

Script tersebut menjalankan file `test-all-tugas.ts` untuk menguji jalur sukses (*success path*) dan jalur kegagalan (*failure path*).

### A. Pengujian Jalur Sukses (Success Path)

Berikut input dan hasil pengujian yang berhasil dilakukan:

| No. | Pengujian | Input/Request | Output Aktual |
|---|---|---|---|
| 1 | Health Check | `GET /health` | HTTP 200 |
| 2 | Registrasi Pengguna Baru | `POST /auth/register` dengan data pengguna valid | HTTP 201 |
| 3 | Login Akun Staf | `POST /auth/login` dengan email dan password benar | HTTP 200 |
| 4 | Membaca Daftar Buku | `GET /api/buku` dengan token valid | HTTP 200 |
| 5 | Membaca Detail Buku | `GET /api/buku/29` dengan token valid | HTTP 200 |
| 6 | Menambah Buku Baru | `POST /api/buku` dengan data buku valid dan token staf | HTTP 201 |
| 7 | Memperbarui Data Buku | `PATCH /api/buku/29` dengan data valid dan token staf | HTTP 200 |
| 8 | Membuat Peminjaman Buku | `POST /pinjaman` dengan data peminjaman valid | HTTP 201 |
| 9 | Mengembalikan Buku | `PATCH /pinjaman/6/kembali` dengan token staf | HTTP 200 |

**Hasil:** Seluruh 9 pengujian jalur sukses dinyatakan PASS.

### B. Pengujian Jalur Kegagalan (Failure Path)

Pengujian dilakukan dengan memberikan input yang tidak valid atau melakukan request yang tidak sesuai ketentuan aplikasi.

| No. | Pengujian | Input/Request | Output Aktual |
|---|---|---|---|
| 1 | Route Tidak Ditemukan | `GET /api/route-yang-pasti-tidak-ada-404` | HTTP 404 — `NOT_FOUND` |
| 2 | Buku ID Tidak Ditemukan | `GET /api/buku/999999` | HTTP 404 — `NOT_FOUND` |
| 3 | ID Route Parameter Tidak Valid | `GET /api/buku/bukan_angka` | HTTP 400 — `VALIDATION_ERROR` |
| 4 | Registrasi dengan Nama Kosong | `POST /auth/register` dengan nama kosong | HTTP 400 — `VALIDATION_ERROR` |
| 5 | Registrasi Email Duplikat | `POST /auth/register` menggunakan email yang sudah terdaftar | HTTP 409 — `CONFLICT` |
| 6 | Login dengan Password Salah | `POST /auth/login` dengan password salah | HTTP 401 — `UNAUTHORIZED` |
| 7 | Akses Tanpa Token | `GET /api/buku` tanpa Authorization token | HTTP 401 — `UNAUTHORIZED` |
| 8 | Akses dengan Token Palsu | `GET /api/buku` menggunakan token tidak valid | HTTP 401 — `UNAUTHORIZED` |
| 9 | Akses Endpoint Staf oleh Pengguna | `POST /api/buku` menggunakan token role pengguna | HTTP 403 — `FORBIDDEN` |
| 10 | Pengembalian Buku Dua Kali | `PATCH /pinjaman/6/kembali` setelah buku dikembalikan | HTTP 409 — `CONFLICT` |
| 11 | Format JSON Rusak | `POST /auth/login` dengan JSON tidak valid | HTTP 400 — `BAD_REQUEST` |
| 12 | Payload Terlalu Besar | `POST /auth/register` dengan payload lebih dari 10 KB | HTTP 413 — `PAYLOAD_TOO_LARGE` |

**Hasil:** Seluruh 12 pengujian jalur kegagalan dinyatakan PASS. Aplikasi berhasil memberikan status HTTP dan kode error sesuai kondisi yang diuji.

### C. Pengujian Validasi Environment

Pengujian ini dilakukan untuk memastikan aplikasi menolak konfigurasi environment yang tidak sesuai format.

**Perintah pengujian:**

```powershell
$env:JWT_EXPIRES_IN="abc123"
npx tsx -e "import './src/config/env.ts'"
```

**Input:**

```text
JWT_EXPIRES_IN=abc123
```

**Output aktual:**

```text
============================================================
[ENV_CONFIG_ERROR] Konfigurasi environment tidak valid:
 - JWT_EXPIRES_IN harus menggunakan format durasi yang valid (contoh: 15m, 1h, atau 1d)
============================================================
```

**Kesimpulan:** Pengujian berhasil. Aplikasi mendeteksi format durasi yang tidak valid dan menolak konfigurasi tersebut.

Setelah pengujian, variabel environment sementara dikembalikan dengan perintah:

```powershell
Remove-Item Env:JWT_EXPIRES_IN
```

### D. Pengujian Redaction pada Logger

Pengujian dilakukan untuk memastikan informasi sensitif tidak ditampilkan secara langsung pada log.

**Perintah pengujian:**

```powershell
npx tsx -e "import { logger } from './src/utils/logger.ts'; logger.info('Pengujian password=contohRahasia123', { password: 'contohRahasia123', token: 'tokenPercobaan123', nama: 'Rasya' });"
```

**Input pengujian:**

```text
password=contohRahasia123
token=tokenPercobaan123
nama=Rasya
```

**Output yang diharapkan:**

```json
{
  "level": "info",
  "message": "Pengujian password=[REDACTED]",
  "context": {
    "password": "[REDACTED]",
    "token": "[REDACTED]",
    "nama": "Rasya"
  }
}
```

**Kesimpulan:** Pengujian berhasil. Informasi password dan token disamarkan menjadi `[REDACTED]`, sedangkan informasi non-sensitif tetap dapat ditampilkan.

### E. Pengujian Graceful Shutdown

Pengujian dilakukan dengan menjalankan aplikasi menggunakan:

```bash
npm start
```

Setelah server berjalan, tombol `Ctrl + C` ditekan untuk mengirim sinyal `SIGINT`.

**Output aktual:**

```json
{
  "level": "info",
  "message": "Server Sistem Perpustakaan berjalan ..."
}
{
  "level": "info",
  "message": "Menerima sinyal SIGINT, memulai penghentian terkendali (graceful shutdown)..."
}
{
  "level": "info",
  "message": "Server HTTP berhasil ditutup (tidak menerima request baru)"
}
{
  "level": "info",
  "message": "Koneksi database Prisma berhasil ditutup"
}
{
  "level": "info",
  "message": "Penghentian terkendali selesai. Proses keluar dengan aman."
}
```

**Kesimpulan:** Pengujian berhasil. Server dapat menerima sinyal penghentian, menutup server HTTP, memutus koneksi database, dan mengakhiri proses secara aman.

### F. Pengujian TypeScript

Pemeriksaan tipe TypeScript dilakukan menggunakan perintah:

```bash
npx tsc --noEmit
```

**Output aktual:**

```text
PS> npx tsc --noEmit
PS>
```

**Kesimpulan:** Pengujian berhasil. Tidak ditemukan error TypeScript dan proses pemeriksaan selesai tanpa menghasilkan file JavaScript.

## 7. Ringkasan Hasil Pengujian

Berdasarkan hasil pengujian menggunakan `npm test`, diperoleh hasil sebagai berikut:

| Keterangan | Hasil |
|---|---:|
| Total pengujian API | 21 |
| Pengujian jalur sukses | 9 |
| Pengujian jalur kegagalan | 12 |
| Pengujian berhasil | 21 |
| Pengujian gagal | 0 |
| Persentase keberhasilan | 100% |

Output akhir dari terminal:

```text
============================================================
            RINGKASAN AKHIR PENGUJIAN TUGAS
============================================================
Total Pengujian : 21
Pengujian Lolos : 21 / 21
Status Kelulusan: SEMPURNA (100% PASS)
============================================================
```

Selain pengujian API, validasi environment, redaksi logger, dan graceful shutdown juga telah diuji secara terpisah dan berhasil.

## 8. Kesimpulan

Berdasarkan implementasi dan pengujian yang telah dilakukan, Mini Project Sistem Informasi Perpustakaan telah menerapkan beberapa mekanisme ketahanan operasional.

Aplikasi mampu menangani request berhasil maupun gagal dengan respons yang konsisten, melakukan pencatatan log secara terstruktur, menyamarkan informasi sensitif, memvalidasi konfigurasi environment, serta melakukan penghentian server secara terkendali.

Hasil pengujian otomatis menunjukkan 21 dari 21 skenario berhasil dijalankan dengan persentase kelulusan sebesar 100%.

Dengan demikian, implementasi fitur ketahanan operasional pada proyek ini telah berjalan sesuai dengan hasil pengujian yang dilakukan.