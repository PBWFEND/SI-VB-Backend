# Latihan Individu - Error Handling, Logging, dan Konfigurasi

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-VB

## Deskripsi

Project ini merupakan latihan penerapan keamanan API pada sistem perpustakaan berbasis Node.js, Express, TypeScript, dan Prisma.

Pengujian dilakukan untuk memastikan aplikasi dapat menangani error dengan tepat, membatasi akses berdasarkan role pengguna, mengatur level logging, menyamarkan informasi sensitif, serta memvalidasi konfigurasi environment sebelum server dijalankan.

## Hasil Pengujian

### 1. Pengujian Endpoint GET Buku Berdasarkan ID

**Tujuan:** Memastikan API memberikan respons `404 Not Found` ketika buku dengan ID yang diminta tidak ditemukan.

**Perintah pengujian (CMD):**

```cmd
curl.exe -i http://localhost:3000/api/buku/999999 -H "Authorization: Bearer <TOKEN>"
```

**Hasil pengujian:**

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
```

```json
{
  "status": "error",
  "code": "NOT_FOUND",
  "message": "Buku dengan ID 999999 tidak ditemukan",
  "requestId": "54a684ac-af8b-426a-b3f7-d52965eccce3"
}
```

**Kesimpulan:** Pengujian berhasil. API dapat mengenali data buku yang tidak ditemukan dan mengembalikan status HTTP 404 dengan kode error `NOT_FOUND`.

### 2. Pengujian Error FORBIDDEN

**Tujuan:** Memastikan pengguna dengan role yang tidak memiliki izin tidak dapat melakukan operasi yang hanya diperbolehkan untuk role tertentu.

Pengujian dilakukan menggunakan akun dengan role `pengguna` untuk mencoba menambahkan data buku melalui endpoint POST `/api/buku`.

**Perintah pengujian:**

```cmd
curl.exe -i -X POST http://localhost:3000/api/buku -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN_PENGGUNA>" -d "{\"judul\":\"Buku Uji\",\"penulis\":\"Penulis Uji\",\"tahun\":2024,\"stok\":5}"
```

**Hasil pengujian:**

```http
HTTP/1.1 403 Forbidden
```

**Kesimpulan:** Pengujian berhasil. Pengguna dengan role `pengguna` tidak dapat melakukan operasi yang tidak diizinkan. Aplikasi menggunakan kode error `FORBIDDEN` untuk menunjukkan bahwa akses ditolak.

### 3. Pengujian LOG_LEVEL

**Tujuan:** Memastikan aplikasi dapat menampilkan log berdasarkan tingkat logging yang ditentukan melalui environment variable.

Pengujian dilakukan menggunakan PowerShell.

**A. Pengujian LOG_LEVEL=debug**

Perintah:

```powershell
$env:LOG_LEVEL="debug"; npm run dev
```

Saat server berjalan, muncul log:

```json
{
  "timestamp": "2026-11-28T13:29:58.842Z",
  "level": "info",
  "message": "Server Sistem Perpustakaan berjalan di http://localhost:3000",
  "context": {
    "port": 3000,
    "nodeEnv": "development",
    "logLevel": "debug"
  }
}
```

Setelah endpoint health diakses, muncul log:

```json
{
  "timestamp": "2026-11-28T13:30:27.881Z",
  "level": "info",
  "message": "HTTP Request Completed",
  "context": {
    "requestId": "4f5136d9-1843-4cd3-bb74-76078ad616b5",
    "method": "GET",
    "url": "/health",
    "statusCode": 200,
    "durationMs": 24,
    "ip": "::1",
    "userAgent": "curl/8.22.0"
  }
}
```

**B. Pengujian LOG_LEVEL=warn**

Perintah:

```powershell
$env:LOG_LEVEL="warn"; npm run dev
```

Kemudian endpoint health diuji melalui CMD:

```cmd
curl.exe -i http://localhost:3000/health
```

Hasil:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
```

```json
{
  "status": "OK",
  "message": "Server berjalan dengan baik",
  "requestId": "48ec38d5-8759-43e4-8ee1-e7071621f745"
}
```

Pada terminal server, log berlevel `info` tidak ditampilkan ketika menggunakan `LOG_LEVEL=warn`.

**Kesimpulan:** Pengujian berhasil. Pada level `debug`, log informasi dapat ditampilkan. Sementara itu, pada level `warn`, log dengan level `info` disembunyikan. Meskipun demikian, server tetap berjalan dan endpoint health memberikan respons HTTP 200.

### 4. Pengujian Redaksi Data Sensitif

**Tujuan:** Memastikan informasi sensitif seperti password dan password hash tidak ditampilkan secara langsung dalam log.

Pengujian dilakukan dengan memasukkan field `password` dan `passwordHash` ke dalam konteks log, termasuk pada objek bersarang.

**Perintah pengujian (PowerShell):**

```powershell
$env:LOG_LEVEL="debug"; npx tsx -e "import { logger } from './src/utils/logger.ts'; logger.debug('Pengujian redaksi password', { email: 'tes@example.com', password: 'Rahasia123!', nested: { passwordHash: 'hash-rahasia' } });"
```

**Hasil pengujian:**

```json
{
  "timestamp": "2026-11-28T13:36:11.984Z",
  "level": "debug",
  "message": "Pengujian redaksi password",
  "context": {
    "email": "tes@example.com",
    "password": "[REDACTED]",
    "nested": {
      "passwordHash": "[REDACTED]"
    }
  }
}
```

**Kesimpulan:** Pengujian berhasil. Nilai `password` dan `passwordHash` tidak ditampilkan dalam bentuk aslinya, tetapi diganti dengan `[REDACTED]`. Proses penyamaran juga berjalan pada objek bersarang.

### 5. Penanganan Uncaught Exception dan Unhandled Rejection

Pada aplikasi terdapat mekanisme penanganan error proses untuk `uncaughtException` dan `unhandledRejection`.

- `uncaughtException` ditangani dengan melakukan pencatatan error dan graceful shutdown sebelum proses dihentikan.
- `unhandledRejection` dicatat sebagai error, tetapi tidak selalu langsung menghentikan proses.

Penjelasan lebih lengkap mengenai alasan perbedaan penanganan kedua error tersebut terdapat pada file `refleksi.md`.

### 6. Pengujian Validasi Environment Variable

**Tujuan:** Memastikan aplikasi menolak konfigurasi environment yang tidak memenuhi persyaratan keamanan.

Pengujian dilakukan dengan memberikan nilai `JWT_SECRET` yang terlalu pendek.

**Perintah pengujian (PowerShell):**

```powershell
$env:JWT_SECRET="123"; npm run dev
```

**Hasil pengujian:**

```text
============================================================
[ENV_CONFIG_ERROR] Konfigurasi environment tidak valid:
 - JWT_SECRET harus memiliki panjang minimal 16 karakter demi keamanan
============================================================
```

**Kesimpulan:** Pengujian berhasil. Aplikasi mendeteksi bahwa `JWT_SECRET` hanya memiliki panjang 3 karakter, sedangkan panjang minimal yang ditentukan adalah 16 karakter. Oleh karena itu, aplikasi menolak konfigurasi tersebut dan tidak melanjutkan proses menjalankan server.

## Kesimpulan Akhir

Berdasarkan pengujian yang telah dilakukan, fitur keamanan API pada project ini telah menunjukkan hasil sesuai dengan tujuan pengujian, yaitu:

1. API dapat mengembalikan error `NOT_FOUND` ketika data buku tidak ditemukan.
2. API dapat menolak akses yang tidak sesuai dengan hak akses pengguna menggunakan `FORBIDDEN`.
3. Logger dapat menampilkan log sesuai dengan konfigurasi `LOG_LEVEL`.
4. Informasi sensitif seperti password dan password hash dapat disamarkan menjadi `[REDACTED]`.
5. Aplikasi memiliki mekanisme penanganan `uncaughtException` dan `unhandledRejection`.
6. Aplikasi dapat mendeteksi konfigurasi environment yang tidak valid sebelum server dijalankan.

Dengan demikian, penerapan dan pengujian keamanan API pada latihan individu ini telah dilakukan sesuai dengan kriteria tugas.