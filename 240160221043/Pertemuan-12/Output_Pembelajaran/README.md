
# WarungKu API – Tugas Ketahanan Operasional

## Identitas

- **Nama:** Salwa Ananda Rachmat
- **NIM:** 240160221043
- **Program Studi:** Sistem Informasi
- **Mata Kuliah:** Pemrograman Backend Web
- **Pertemuan:** 12
- **Tugas:** Output Pembelajaran – Tugas Ketahanan Operasional

---

## 1. Deskripsi Project

WarungKu API merupakan aplikasi backend berbasis REST API menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

Pada Pertemuan 12, project dikembangkan dengan menerapkan ketahanan operasional (*operational resilience*) agar aplikasi lebih aman, stabil, mudah dipantau, dan mampu menangani kesalahan secara konsisten.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Helmet
- CORS
- JSON Web Token (JWT)
- dotenv
- tsx

## 3. Struktur Project

```text
Output_Pembelajaran/
├── prisma/
│   ├── generated/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   ├── menu.controller.ts
│   │   └── protected.controller.ts
│   ├── errors/
│   │   └── app-error.ts
│   ├── logger/
│   │   └── logger.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── request.middleware.ts
│   │   └── role.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── menu.routes.ts
│   │   └── protected.routes.ts
│   └── service/
│       ├── auth.service.ts
│       ├── menu.service.ts
│       └── token.service.ts
├── app.ts
├── client.ts
├── server.ts
├── test-logger.ts
├── prisma.config.ts
├── .env
├── .env.example
├── package.json
└── README.md
```

## 4. Implementasi Ketahanan Operasional

### 4.1 AppError

Membuat class `AppError` pada `src/errors/app-error.ts` untuk menangani kesalahan aplikasi secara terstruktur.

Kode error yang digunakan:

| Kode | HTTP Status | Keterangan |
|---|---:|---|
| BAD_REQUEST | 400 | Permintaan tidak valid |
| UNAUTHORIZED | 401 | Autentikasi diperlukan |
| FORBIDDEN | 403 | Akses ditolak |
| NOT_FOUND | 404 | Data tidak ditemukan |
| CONFLICT | 409 | Terjadi konflik data |
| VALIDATION_ERROR | 422 | Validasi gagal |
| PAYLOAD_TOO_LARGE | 413 | Ukuran request terlalu besar |
| INTERNAL_SERVER_ERROR | 500 | Kesalahan internal server |

### 4.2 Centralized Error Handler

Penanganan error dilakukan secara terpusat di `app.ts`.

Dengan pendekatan ini, error dari controller dan service diteruskan menggunakan `next(error)` sehingga dapat diproses oleh satu error handler.

Error yang ditangani meliputi:
- AppError.
- Error dari Prisma.
- JSON request yang tidak valid.
- Payload request yang terlalu besar.
- Error internal server.

### 4.3 Database Error Mapping

Error Prisma dipetakan menjadi HTTP status dan kode error yang sesuai.

| Prisma Code | HTTP Status | Kode |
|---|---:|---|
| P2002 | 409 | CONFLICT |
| P2025 | 404 | NOT_FOUND |
| P2003 | 400 | BAD_REQUEST |

Pemetaan ini membantu memberikan respons yang konsisten ketika terjadi kesalahan database.

### 4.4 Structured Logger

Membuat logger pada `src/logger/logger.ts` dengan format JSON.

Informasi log meliputi:
- Timestamp.
- Level log.
- Pesan.
- Context tambahan.

Logger mendukung empat level:
- debug
- info
- warn
- error

Logger juga menerapkan redaction untuk menyembunyikan informasi sensitif seperti:
- password
- passwordHash
- token
- secret
- authorization
- cookie
- apiKey

Data sensitif akan diganti menjadi `[REDACTED]`, termasuk data sensitif yang berada di dalam object bertingkat.

### 4.5 Request ID dan Request Duration

Membuat middleware `requestLogger` pada `src/middleware/request.middleware.ts`.

Middleware ini berfungsi untuk:
- Membuat ID unik menggunakan `randomUUID()`.
- Menambahkan header `X-Request-Id` pada setiap response.
- Mencatat HTTP method dan request path.
- Mencatat HTTP status code.
- Menghitung durasi request dalam milidetik.

Request ID juga digunakan dalam error log agar setiap error dapat ditelusuri berdasarkan request yang bersangkutan.

### 4.6 Environment Configuration Validation

Membuat konfigurasi environment pada `src/config/env.ts`.

Validasi konfigurasi meliputi:
- PORT harus berupa angka antara 1 sampai 65535.
- LOG_LEVEL harus menggunakan debug, info, warn, atau error.
- DATABASE_URL wajib tersedia.
- JWT_SECRET wajib tersedia dan minimal 32 karakter.
- JWT_EXPIRES_IN memiliki nilai default `1d`.

File `.env.example` digunakan sebagai template konfigurasi tanpa menyimpan secret asli.

### 4.7 Graceful Shutdown

Menerapkan graceful shutdown pada `server.ts` menggunakan signal `SIGINT` dan `SIGTERM`.

Ketika server menerima signal penghentian:
1. Server mulai menghentikan penerimaan koneksi baru.
2. Menunggu koneksi HTTP yang sedang berjalan selesai.
3. Memutuskan koneksi database Prisma.
4. Mencatat proses shutdown ke logger.
5. Menghentikan proses aplikasi.

Tujuannya agar aplikasi dapat dihentikan dengan lebih aman dan tidak meninggalkan koneksi database yang terbuka.

## 5. Konfigurasi Environment

Contoh isi `.env.example`:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3012
LOG_LEVEL=info
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=1d
```

File `.env` digunakan untuk konfigurasi lokal. Jangan mengunggah secret asli ke repository publik.

## 6. Cara Menjalankan Project

### 6.1 Install Dependencies

```bash
npm install
```

### 6.2 Generate Prisma Client

```bash
npx prisma generate
```

### 6.3 Jalankan Migration

```bash
npx prisma migrate dev
```

### 6.4 Jalankan Development Server

```bash
npm run dev
```

Atau jalankan server secara langsung:

```bash
npm start
```

Server berjalan pada:

```text
http://localhost:3012
```

## 7. Pengujian

Pengujian dilakukan menggunakan PowerShell dan terminal Windows.

### 7.1 TypeScript Check

Perintah:

```bash
npx tsc --noEmit
```

Hasil: Berhasil tanpa error TypeScript.

### 7.2 Request ID

Melakukan request ke endpoint utama:

```powershell
Invoke-WebRequest -Uri "http://localhost:3012/"
```

Hasil: Response berhasil dan memiliki header `X-Request-Id`.

### 7.3 Error 404

Melakukan request ke endpoint yang tidak tersedia:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/endpoint-tidak-ada"
```

Hasil: Mengembalikan HTTP 404 dengan kode `NOT_FOUND`.

### 7.4 Invalid JSON

Mengirim request dengan format JSON yang tidak valid.

Hasil: Mengembalikan HTTP 400 dengan kode `BAD_REQUEST`.

### 7.5 Payload Too Large

Mengirim request dengan ukuran payload melebihi batas 10 KB.

Hasil: Mengembalikan HTTP 413 dengan kode `PAYLOAD_TOO_LARGE`.

### 7.6 Prisma P2025

Melakukan penghapusan data menu yang tidak tersedia:

```powershell
Invoke-RestMethod -Uri "http://localhost:3012/menu/999999" -Method DELETE
```

Hasil: Mengembalikan HTTP 404 dengan kode `NOT_FOUND`.

### 7.7 Prisma P2002

Melakukan registrasi dengan email yang sama sebanyak dua kali.

Hasil:
- Registrasi pertama berhasil.
- Registrasi kedua ditolak karena email sudah terdaftar.
- Mengembalikan HTTP 409 dengan kode `CONFLICT`.

Contoh response:

```json
{
  "success": false,
  "code": "CONFLICT",
  "message": "Data sudah tersedia atau duplikat"
}
```

### 7.8 Logger dan Redaction

Menjalankan pengujian logger:

```powershell
$env:LOG_LEVEL = "debug"
npx tsx test-logger.ts
```

Hasil: Logger menampilkan level debug, info, warn, dan error. Informasi sensitif disembunyikan menggunakan `[REDACTED]`, termasuk pada object bertingkat.

### 7.9 Environment Validation

Pengujian dilakukan dengan memberikan konfigurasi PORT dan LOG_LEVEL yang tidak valid serta menguji konfigurasi DATABASE_URL dan JWT_SECRET yang kosong.

Hasil: Aplikasi menolak konfigurasi yang tidak valid dan menampilkan pesan kesalahan yang sesuai.

### 7.10 Graceful Shutdown

Menjalankan server secara langsung:

```powershell
npx tsx server.ts
```

Kemudian menghentikan server menggunakan `Ctrl + C`.

Hasil: Server menjalankan proses graceful shutdown dan koneksi database Prisma berhasil ditutup.

## 8. Kesimpulan

Pada Pertemuan 12, project WarungKu API telah dikembangkan dengan menerapkan konsep ketahanan operasional.

Implementasi meliputi penanganan error terpusat, pemetaan error database, structured logger dengan redaction, request ID, pencatatan durasi request, validasi environment, serta graceful shutdown.

Berdasarkan pengujian yang telah dilakukan, fitur-fitur tersebut berjalan sesuai dengan tujuan implementasi dan membantu meningkatkan keamanan, stabilitas, serta kemudahan pemantauan aplikasi backend.
