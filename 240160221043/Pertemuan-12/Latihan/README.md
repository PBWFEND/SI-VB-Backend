# Latihan Pertemuan 12 – Error Handling, Logging, dan Operational Resilience

**Nama:** Salwa Ananda Rachmat  
**NIM:** 240160221043  
**Program Studi:** Sistem Informasi  
**Mata Kuliah:** Pemrograman Backend Web

---

## 1. Implementasi AppError dan NOT_FOUND

Membuat class `AppError` pada `src/errors/app-error.ts` untuk menangani error secara terstruktur dan konsisten.

Pada endpoint `GET /menu/:id`, apabila ID menu tidak ditemukan, API menghasilkan:
- HTTP Status: `404 Not Found`
- Error Code: `NOT_FOUND`
- Pesan: `Menu tidak ditemukan`

**Hasil Pengujian:**

Request:
`GET http://localhost:3012/menu/9999`

Response:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Menu tidak ditemukan"
}
```

## 2. Implementasi Error FORBIDDEN

Menambahkan error code `FORBIDDEN` dengan status HTTP `403 Forbidden`.

Factory function `forbidden()` dibuat pada `src/errors/app-error.ts` dan diterapkan pada middleware `authorizeRole`.

Apabila pengguna tidak memiliki role yang sesuai, middleware meneruskan error FORBIDDEN ke centralized error handler.

## 3. Implementasi Structured Logger

Membuat logger pada `src/logger/logger.ts` dengan empat level:
- `debug`
- `info`
- `warn`
- `error`

Konfigurasi `LOG_LEVEL` menentukan level log yang ditampilkan.

**Hasil Pengujian:**

| LOG_LEVEL | Log yang Ditampilkan |
|---|---|
| `debug` | debug, info, warn, error |
| `warn` | warn, error |

Ketika menggunakan `LOG_LEVEL=warn`, log dengan level debug dan info tidak ditampilkan.

## 4. Redaksi Data Sensitif pada Logger

Logger dilengkapi mekanisme redaksi untuk menyembunyikan informasi sensitif sebelum ditampilkan.

Field yang disamarkan:
- `password`
- `passwordHash`
- `token`
- `secret`

Nilai informasi sensitif diganti menjadi `[REDACTED]`.

**Hasil Pengujian:**

Password, passwordHash, dan token tidak ditampilkan dalam bentuk aslinya pada output logger.

## 5. Penanganan uncaughtException dan unhandledRejection

**uncaughtException** merupakan exception yang tidak ditangani oleh mekanisme penanganan error yang sesuai.

Proses sebaiknya dihentikan secara terkontrol setelah melakukan pencatatan error dan cleanup karena kondisi internal aplikasi mungkin sudah tidak konsisten.

**unhandledRejection** merupakan Promise yang mengalami penolakan tanpa penanganan yang sesuai.

Unhandled rejection perlu dicatat dan ditangani sesuai kebijakan aplikasi. Proses tidak selalu harus langsung dihentikan apabila kegagalan dapat ditangani dengan aman dan kondisi aplikasi tetap konsisten.

## 6. Validasi Environment Variable

Membuat konfigurasi environment pada `src/config/env.ts`.

Validasi diterapkan pada:
- `PORT`: harus berupa bilangan bulat antara 1 sampai 65535.
- `LOG_LEVEL`: hanya menerima debug, info, warn, atau error.

Konfigurasi PORT digunakan pada `server.ts` sebelum server dijalankan.

**Hasil Pengujian:**

Pengujian dilakukan dengan memberikan nilai `PORT=abc`.

Hasil:

```text
Error: Konfigurasi PORT tidak valid: "abc".
PORT harus berupa angka antara 1–65535.
```

Aplikasi menghentikan proses startup karena nilai PORT tidak valid.

Pengujian berikutnya menggunakan `PORT=3012` dan server berhasil dijalankan:

```text
WarungKu API berjalan di http://localhost:3012
```

## 7. Kesimpulan

Pada latihan Pertemuan 12, WarungKu API telah menerapkan mekanisme error handling terstruktur menggunakan AppError, penanganan error NOT_FOUND dan FORBIDDEN, structured logger dengan pengaturan LOG_LEVEL, redaksi data sensitif, serta validasi environment variable.

Implementasi tersebut membantu meningkatkan konsistensi penanganan kesalahan, keamanan informasi pada log, dan keandalan proses startup aplikasi.
