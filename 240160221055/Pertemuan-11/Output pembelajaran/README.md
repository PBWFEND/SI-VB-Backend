# Tugas Keamanan API
**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-VB

## 1. Deskripsi Project

Project ini merupakan pengembangan API dengan menerapkan beberapa mekanisme keamanan untuk melindungi aplikasi dari input yang tidak valid, akses tanpa autentikasi, permintaan berlebihan, serta kesalahan dalam pemrosesan request.

Penerapan keamanan dilakukan pada API menggunakan Express.js, TypeScript, dan Prisma dengan database SQLite.

## 2. Fitur Keamanan yang Diterapkan

Beberapa fitur keamanan yang diterapkan dalam project ini adalah:

1. **Input Validation**  
   Melakukan validasi terhadap data yang diterima dari request, baik melalui request body, query parameter, maupun route parameter.

2. **Parameterized Query**  
   Menggunakan Prisma ORM untuk mengelola interaksi dengan database sehingga nilai input diproses sebagai parameter, bukan digabungkan langsung ke dalam query SQL.

3. **Helmet**  
   Menggunakan Helmet untuk menambahkan HTTP security headers, seperti Content-Security-Policy, X-Content-Type-Options, dan X-Frame-Options.

4. **CORS Configuration**  
   Membatasi akses lintas origin agar hanya origin yang telah diizinkan yang dapat mengakses API melalui mekanisme CORS.

5. **Rate Limiting**  
   Membatasi jumlah request dari alamat IP yang sama dalam periode tertentu untuk mengurangi risiko penyalahgunaan API.

6. **Request Body Size Limit**  
   Membatasi ukuran request body maksimal 10 KB agar server tidak menerima payload dengan ukuran berlebihan.

7. **Error Handling**  
   Menangani kesalahan request dan route yang tidak ditemukan dengan memberikan respons yang sesuai tanpa menampilkan informasi internal server kepada pengguna.

8. **Secret Management**  
   Menggunakan environment variable untuk menyimpan konfigurasi sensitif seperti secret key dan informasi koneksi database.

## 3. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Helmet
- CORS
- express-rate-limit
- JSON Web Token (JWT)

## 4. Cara Menjalankan Project

### Instalasi Dependency

```bash
npm install
```

### Menjalankan Development Server

```bash
npm run dev
```

Server berjalan pada:

```text
http://localhost:3000
```

Pastikan konfigurasi environment variable sudah tersedia sebelum menjalankan aplikasi.

## 5. Pengujian Keamanan API

Pengujian dilakukan menggunakan Command Prompt (CMD) dengan bantuan `curl.exe`.

Berikut merupakan daftar pengujian beserta hasil yang diperoleh.

### A. Pengujian Autentikasi

| Pengujian | Hasil |
|---|---|
| Login menggunakan akun yang valid | Berhasil, HTTP 200 OK |
| Login menggunakan email atau password yang salah | HTTP 401 Unauthorized |
| Mengakses endpoint tanpa token | HTTP 401 Unauthorized |
| Mengakses endpoint menggunakan token palsu | HTTP 401 Unauthorized |

**Contoh respons ketika login gagal:**

```json
{
  "message": "Email atau password salah"
}
```

**Contoh respons ketika token tidak ditemukan:**

```json
{
  "message": "Token tidak ditemukan"
}
```

**Kesimpulan:** API dapat membedakan permintaan yang memiliki autentikasi valid dan permintaan yang tidak memiliki token atau menggunakan token tidak valid.

### B. Pengujian Validasi Query Parameter

Pengujian dilakukan dengan mengirimkan nilai query yang tidak sesuai ketentuan.

| Endpoint | Input Pengujian | Hasil |
|---|---|---|
| `/buku?stok=asal` | Nilai stok tidak valid | HTTP 400 |
| `/buku?penulis=...` | Panjang penulis lebih dari 100 karakter | HTTP 400 |
| `/pinjaman?status=rusak` | Status tidak sesuai pilihan | HTTP 400 |

**Contoh respons validasi stok:**

```json
{
  "message": "Parameter stok harus berupa 'tersedia' atau 'habis'"
}
```

**Contoh respons validasi penulis:**

```json
{
  "message": "Parameter penulis maks 100 karakter"
}
```

**Contoh respons validasi status pinjaman:**

```json
{
  "message": "Parameter status harus berupa 'aktif' atau 'selesai'"
}
```

**Kesimpulan:** API menolak query parameter yang tidak sesuai dengan format dan ketentuan yang telah ditentukan.

### C. Pengujian Validasi Route Parameter

Pengujian dilakukan pada endpoint detail buku dengan memasukkan berbagai format ID.

| Input ID | Hasil |
|---|---|
| `abc` | HTTP 400 |
| `-12` | HTTP 400 |
| `0` | HTTP 400 |
| `1e2` | HTTP 400 setelah perbaikan validasi |
| `0x10` | HTTP 400 setelah perbaikan validasi |

Respons yang diharapkan:

```json
{
  "message": "ID harus berupa angka positif"
}
```

**Kesimpulan:** Validasi ID diperketat agar hanya menerima bilangan bulat positif dalam format angka desimal. Format seperti notasi eksponen dan heksadesimal juga ditolak.

### D. Pengujian Format JSON Tidak Valid

Pengujian dilakukan dengan mengirimkan request body yang memiliki format JSON rusak.

Hasil:

```text
HTTP/1.1 400 Bad Request
```

Respons:

```json
{
  "message": "Format JSON tidak valid"
}
```

**Kesimpulan:** Server dapat mendeteksi format JSON yang tidak valid dan memberikan respons kesalahan yang sesuai.

### E. Pengujian Ukuran Request Body

Pengujian dilakukan dengan mengirimkan payload berukuran lebih dari batas maksimal 10 KB.

Hasil:

```text
HTTP/1.1 413 Payload Too Large
```

Respons:

```json
{
  "message": "Ukuran permintaan melebihi batas yang diizinkan (maks 10 KB)"
}
```

**Kesimpulan:** Server berhasil menolak request dengan ukuran payload yang melebihi batas yang telah ditentukan.

### F. Pengujian Error Handler dan Route Tidak Ditemukan

Pengujian dilakukan dengan mengakses endpoint yang tidak tersedia.

Endpoint:

```text
GET /endpoint-tidak-ada
```

Hasil:

```text
HTTP/1.1 404 Not Found
```

Respons:

```json
{
  "message": "Route GET /endpoint-tidak-ada tidak ditemukan"
}
```

**Kesimpulan:** Server dapat menangani permintaan ke endpoint yang tidak tersedia dengan memberikan status 404 dan pesan yang sesuai.

### G. Pengujian Helmet Security Headers

Pengujian dilakukan dengan memeriksa response headers dari API menggunakan perintah `curl.exe -i`.

Beberapa header keamanan yang berhasil ditemukan:

| Header | Fungsi |
|---|---|
| Content-Security-Policy | Membatasi sumber konten yang dapat dimuat |
| X-Content-Type-Options | Mencegah MIME type sniffing |
| X-Frame-Options | Membatasi penggunaan halaman dalam frame |
| Strict-Transport-Security | Mengatur kebijakan penggunaan HTTPS |
| Referrer-Policy | Mengatur informasi referrer yang dikirimkan |

**Kesimpulan:** Helmet berhasil menambahkan sejumlah HTTP security headers pada respons API.

### H. Pengujian CORS

Pengujian dilakukan menggunakan request preflight OPTIONS dengan origin yang telah diizinkan.

Origin yang diuji:

```text
http://localhost:5173
```

Hasil:

```text
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
```

Pengujian tambahan menggunakan origin yang tidak terdaftar menghasilkan:

```text
HTTP/1.1 403 Forbidden
```

**Kesimpulan:** Konfigurasi CORS berhasil menerima origin yang diizinkan dan menolak origin yang tidak terdaftar.

### I. Pengujian Rate Limiting

Pengujian dilakukan dengan mengirimkan request login secara berulang menggunakan alamat IP yang sama.

Batas percobaan autentikasi:

- Maksimal 5 request dalam 15 menit.
- Setelah batas terlampaui, server menolak request berikutnya.

Hasil setelah melewati batas:

```text
HTTP/1.1 429 Too Many Requests
```

Respons:

```json
{
  "message": "Terlalu banyak percobaan autentikasi. Coba lagi dalam 15 menit."
}
```

Pengujian juga menunjukkan adanya header:

```text
RateLimit
RateLimit-Policy
Retry-After
```

**Kesimpulan:** Rate limiting berhasil membatasi percobaan autentikasi berulang dan memberikan respons HTTP 429 ketika batas request terlampaui.

### J. Pengujian Parameterized Query

Penggunaan Prisma ORM diterapkan dalam proses interaksi dengan database. Operasi database dilakukan melalui Prisma Client, bukan dengan menggabungkan input pengguna secara langsung ke dalam string query SQL.

**Kesimpulan:** Penggunaan Prisma ORM membantu mengurangi risiko SQL Injection melalui pemrosesan parameter pada operasi database. Pengujian ini diverifikasi melalui implementasi kode, bukan hanya melalui respons `curl.exe`.

## 6. Ringkasan Hasil Pengujian

| No. | Aspek Pengujian | Hasil |
|---|---|---|
| 1 | Autentikasi | Berhasil |
| 2 | Validasi query parameter | Berhasil |
| 3 | Validasi route parameter | Berhasil setelah perbaikan |
| 4 | Format JSON tidak valid | Berhasil |
| 5 | Batas ukuran request body | Berhasil |
| 6 | Error handler dan 404 | Berhasil |
| 7 | Helmet security headers | Berhasil |
| 8 | CORS | Berhasil |
| 9 | Rate limiting | Berhasil |
| 10 | Parameterized query | Diterapkan melalui Prisma ORM |
| 11 | Secret management | Menggunakan environment variable |

## 7. Kesimpulan

Berdasarkan implementasi dan pengujian yang telah dilakukan, API telah dilengkapi dengan beberapa mekanisme keamanan, mulai dari validasi input, autentikasi, pembatasan request, pengaturan CORS, penggunaan Helmet, hingga penanganan kesalahan.

Pengujian menggunakan `curl.exe` menunjukkan bahwa API dapat memberikan respons sesuai kondisi request, seperti HTTP 400 untuk input yang tidak valid, HTTP 401 untuk autentikasi yang gagal, HTTP 403 untuk origin yang tidak diizinkan, HTTP 413 untuk payload berlebihan, HTTP 429 ketika batas request terlampaui, dan HTTP 404 untuk route yang tidak ditemukan.

Dengan penerapan tersebut, keamanan API menjadi lebih baik dan risiko kesalahan pemrosesan maupun penyalahgunaan endpoint dapat dikurangi.