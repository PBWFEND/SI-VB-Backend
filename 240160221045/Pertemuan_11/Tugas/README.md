# Tugas Keamanan API – Pertemuan 11

## 1. Tujuan
Menerapkan beberapa lapisan keamanan pada API Perpustakaan untuk mengurangi risiko penyalahgunaan endpoint, input tidak valid, akses yang tidak sah, dan kesalahan pemrosesan request.

## 2. Implementasi Keamanan

### a. Security Headers dengan Helmet
Menggunakan middleware `helmet()` untuk menambahkan HTTP security headers, seperti:
- Content-Security-Policy
- X-Content-Type-Options
- X-Frame-Options
- Referrer-Policy
- Strict-Transport-Security

### b. CORS
CORS dikonfigurasi agar hanya menerima origin yang terdaftar pada variabel lingkungan `CLIENT_ORIGIN`.

Origin yang tidak terdaftar tidak mendapatkan header `Access-Control-Allow-Origin`. CORS bukan pengganti autentikasi atau otorisasi.

### c. Rate Limiting
Pembatasan request diterapkan pada beberapa endpoint:
- POST `/api/buku`: maksimal 5 request per menit.
- POST `/auth/login`: maksimal 5 percobaan dalam 15 menit.
- POST `/auth/register`: maksimal 10 percobaan dalam 15 menit.

Jika batas terlampaui, server mengembalikan HTTP 429.

### d. Validasi Input
Validasi diterapkan pada data buku dan autentikasi, antara lain:
- Judul buku harus berupa teks dan minimal 3 karakter.
- Penulis tidak boleh kosong.
- Tahun dan stok tidak boleh bernilai negatif.
- Password registrasi minimal 8 karakter.
- NIM dan email harus memenuhi format yang ditentukan.
- Role tidak boleh ditentukan sendiri saat registrasi.

### e. Parameterized Query
Pengelolaan data menggunakan Prisma ORM melalui operasi seperti `findMany`, `findUnique`, `create`, `update`, dan `delete`. Tidak menggunakan penggabungan input pengguna secara langsung ke dalam string SQL.

### f. Pembatasan Ukuran Request Body
Middleware `express.json()` menggunakan batas ukuran request sebesar 10 KB. Request yang melebihi batas mendapatkan HTTP 413.

### g. Error Handling
Error ditangani secara terpusat agar detail internal server atau database tidak dikirimkan kepada pengguna. Format JSON yang tidak valid mendapatkan HTTP 400, request terlalu besar mendapatkan HTTP 413, dan kesalahan lainnya mendapatkan pesan umum HTTP 500.

## 3. Hasil Pengujian

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Security headers Helmet pada `/health` | Berhasil, security headers muncul |
| 2 | CORS dengan origin terdaftar | Berhasil, header `Access-Control-Allow-Origin` muncul |
| 3 | CORS dengan origin tidak terdaftar | Berhasil, header `Access-Control-Allow-Origin` tidak muncul |
| 4 | CORS preflight untuk metode yang diizinkan | Berhasil, metode GET, POST, PATCH, dan DELETE tercantum |
| 5 | Rate limit POST `/api/buku` | Berhasil, request keenam mendapatkan HTTP 429 |
| 6 | Validasi judul kurang dari 3 karakter | Berhasil, mendapatkan HTTP 400 |
| 7 | Validasi data penulis, tahun, dan stok | Berhasil, input tidak valid ditolak |
| 8 | Batas ukuran request body | Berhasil, request melebihi 10 KB mendapatkan HTTP 413 |
| 9 | Penanganan JSON tidak valid | Berhasil, mendapatkan HTTP 400 |
| 10 | Rate limit login | Berhasil, percobaan setelah batas mendapatkan HTTP 429 |
| 11 | Registrasi dengan password kurang dari 8 karakter | Berhasil, mendapatkan HTTP 400 |
| 12 | Registrasi dengan format NIM atau email tidak valid | Berhasil, mendapatkan HTTP 400 |
| 13 | Registrasi dengan role yang ditentukan pengguna | Berhasil, mendapatkan HTTP 400 |
| 14 | Pengujian input menyerupai SQL injection pada judul buku | Berhasil, input diperlakukan sebagai teks |
| 15 | Pengujian endpoint yang tidak terdaftar | Berhasil, mendapatkan HTTP 404 |

## 4. Kesimpulan
Penerapan keamanan API pada mini project Perpustakaan telah dilakukan melalui penggunaan Helmet, konfigurasi CORS, rate limiting, validasi input, Prisma ORM, pembatasan ukuran request body, dan error handling terpusat.

Berdasarkan pengujian yang telah dilakukan, fitur-fitur keamanan tersebut memberikan respons sesuai dengan skenario pengujian. Implementasi ini membantu meningkatkan keamanan API serta mengurangi risiko request berlebihan, input tidak valid, dan pengungkapan informasi kesalahan internal.
