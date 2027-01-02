# Mini Project Backend — API Security

## Praktikum Backend — Pertemuan 11

Project ini merupakan pengembangan Mini Project Backend Sistem Perpustakaan dari pertemuan sebelumnya dengan menambahkan beberapa fitur keamanan API menggunakan Node.js, Express, TypeScript, Prisma ORM, dan SQLite.

## 1. Teknologi yang Digunakan

- Node.js
- Express 5
- TypeScript
- Prisma ORM
- SQLite
- Helmet
- CORS
- express-rate-limit

## 2. Fitur Aplikasi

Aplikasi menyediakan REST API untuk mengelola data buku pada sistem perpustakaan.

Fitur utama:
- Menampilkan daftar buku.
- Menampilkan detail buku berdasarkan ID.
- Menambahkan data buku.
- Mengubah data buku.
- Menghapus data buku.
- Memeriksa status server melalui endpoint health check.

## 3. Fitur Keamanan

Beberapa fitur keamanan yang diterapkan:

### a. Helmet

Menggunakan Helmet untuk menambahkan HTTP security headers dan mengurangi risiko serangan yang memanfaatkan konfigurasi header browser.

### b. CORS

Menggunakan CORS untuk membatasi origin yang diperbolehkan mengakses respons API melalui browser.

Origin yang diizinkan:
- `http://localhost:3000`
- `http://localhost:5173`

Request tanpa header Origin tetap diperbolehkan.

### c. Rate Limiting

Membatasi jumlah request agar API tidak menerima permintaan secara berlebihan.

Pengaturan:
- Batas umum API: 20 request dalam 15 detik.
- Endpoint POST `/api/buku`: 5 request dalam 15 detik.

Jika batas terlampaui, API mengembalikan status `429 Too Many Requests`.

### d. Batas Ukuran Request Body

Ukuran JSON request body dibatasi maksimal 100 KB untuk mengurangi risiko request dengan ukuran data yang terlalu besar.

### e. Request ID

Setiap request mendapatkan ID unik menggunakan `randomUUID()`. ID dikirim melalui header `X-Request-Id` untuk membantu proses pelacakan request.

### f. Validasi Input

Validasi dilakukan terhadap data yang diterima API, termasuk:
- Judul buku harus berupa teks dengan panjang 3 sampai 150 karakter.
- Tahun buku harus berada pada rentang 1000 sampai 2100.
- Stok buku tidak boleh bernilai negatif.
- Parameter query dan ID harus memiliki format yang sesuai.

### g. Keamanan Database

Penggunaan Prisma ORM membantu menjalankan query database secara terparameterisasi sehingga mengurangi risiko SQL Injection dibandingkan menyusun query SQL dengan menggabungkan teks input pengguna secara langsung.

## 4. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3011
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
RATE_LIMIT_WINDOW_MS=15000
RATE_LIMIT_MAX=20
```

File `.env` tidak boleh diunggah ke repository karena dapat berisi konfigurasi atau rahasia yang bersifat pribadi.

## 5. Cara Instalasi dan Menjalankan Project

Pastikan Node.js sudah terpasang.

### Langkah 1 — Install Dependencies

```bash
npm install
```

### Langkah 2 — Generate Prisma Client

```bash
npx prisma generate
```

### Langkah 3 — Jalankan Migrasi Database

```bash
npx prisma migrate dev
```

### Langkah 4 — Jalankan Server

```bash
node --experimental-strip-types server.ts
```

Jika berhasil, terminal akan menampilkan:

```text
CRUD REST API berjalan di http://localhost:3011
```

## 6. Daftar Endpoint

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa status server |
| GET | `/api/buku` | Menampilkan seluruh buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

## 7. Hasil Pengujian

Pengujian dilakukan menggunakan API testing client dan PowerShell.

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Health check | Berhasil, status 200 |
| 2 | Menampilkan daftar buku | Berhasil, status 200 |
| 3 | Menambahkan buku valid | Berhasil, status 201 |
| 4 | Menampilkan daftar setelah penambahan | Berhasil, status 200 |
| 5 | Validasi judul kosong | Ditolak, status 400 |
| 6 | Query minStok tidak valid | Ditolak, status 400 |
| 7 | Query minStok melebihi batas | Ditolak, status 400 |
| 8 | Query minStok valid | Berhasil, status 200 |
| 9 | Detail buku berdasarkan ID | Berhasil, status 200 |
| 10 | ID buku tidak ditemukan | Ditolak, status 404 |
| 11 | Mengubah stok buku | Berhasil, status 200 |
| 12 | Mengubah stok menjadi negatif | Ditolak, status 400 |
| 13 | Format JSON tidak valid | Ditolak, status 400 |
| 14 | Request body melebihi 100 KB | Ditolak, status 413 |
| 15 | Endpoint tidak ditemukan | Ditolak, status 404 |
| 16 | CORS dari origin terdaftar | Diizinkan |
| 17 | CORS dari origin tidak terdaftar | Tidak mendapat izin akses respons browser |
| 18 | Rate limit umum | Request ke-21 ditolak, status 429 |
| 19 | Rate limit khusus POST buku | Request ke-6 ditolak, status 429 |
| 20 | Validasi judul kurang dari 3 karakter | Ditolak, status 400 |
| 21 | CORS dari origin tidak terdaftar lainnya | Tidak mendapat header Access-Control-Allow-Origin |

## 8. Latihan Individu

### 1. Menambahkan Rate Limit Khusus POST

Endpoint POST `/api/buku` diberikan pembatasan maksimal 5 request dalam 15 detik. Pengujian menunjukkan lima request pertama berhasil, sedangkan request keenam mendapatkan status 429.

### 2. Validasi Panjang Minimum Judul

Validasi judul buku ditambahkan dengan ketentuan panjang minimal 3 karakter dan maksimal 150 karakter. Judul yang terlalu pendek akan mendapatkan respons 400 Bad Request.

### 3. Pengujian CORS Origin Tidak Terdaftar

Request dari origin yang tidak terdaftar tetap dapat memperoleh respons dari server, tetapi tidak mendapatkan header `Access-Control-Allow-Origin`. Akibatnya, browser tidak memberikan akses kepada JavaScript dari origin tersebut untuk membaca respons API.

### 4. Mengapa Helmet Tidak Dapat Mencegah SQL Injection?

Helmet berfungsi mengatur HTTP security headers untuk membantu melindungi browser dari beberapa risiko keamanan. Helmet tidak mengatur atau memeriksa query database sehingga tidak dapat mencegah SQL Injection secara langsung. Pencegahan SQL Injection dilakukan dengan menggunakan query terparameterisasi atau ORM seperti Prisma.

### 5. Contoh Serangan yang Tidak Dapat Dicegah dengan Input Filter

Salah satu contohnya adalah pencurian session atau token akibat XSS yang terjadi melalui celah pada aplikasi. Input filter saja tidak cukup untuk mengatasi semua bentuk serangan tersebut. Mitigasi dapat dilakukan dengan menerapkan Content Security Policy, melakukan escaping output, serta mengamankan cookie menggunakan atribut HttpOnly dan Secure jika menggunakan cookie untuk menyimpan sesi.

## 9. Kuis Formatif

### 1. Mengapa query terparameterisasi lebih aman dibandingkan penggabungan teks SQL?

Query terparameterisasi memisahkan perintah SQL dengan data yang dimasukkan pengguna. Dengan demikian, input pengguna diperlakukan sebagai data, bukan sebagai bagian dari perintah SQL. Hal ini membantu mencegah SQL Injection.

### 2. Apa tugas utama keamanan header terhadap browser?

Keamanan header membantu mengatur bagaimana browser menangani konten dan interaksi dengan aplikasi. Contohnya adalah mengurangi risiko serangan seperti clickjacking dan membantu membatasi sumber konten yang diperbolehkan.

### 3. Mengapa CORS bukan mekanisme keamanan?

CORS bukan mekanisme autentikasi atau otorisasi. CORS hanya mengatur apakah browser mengizinkan JavaScript dari origin tertentu membaca respons server. CORS tidak menghentikan semua request berbahaya dan tidak menggantikan autentikasi maupun otorisasi.

### 4. Apa tujuan membatasi tingkat login titik akhir?

Rate limiting pada endpoint login bertujuan membatasi jumlah percobaan login dalam periode tertentu. Hal ini membantu mengurangi risiko brute force dan percobaan menebak password secara berulang.

### 5. Mengapa error handler tidak boleh mengirim pesan error database ke klien?

Pesan error database dapat mengandung informasi sensitif seperti struktur tabel, query, atau detail internal aplikasi. Jika dikirim kepada klien, informasi tersebut dapat dimanfaatkan oleh pihak yang tidak bertanggung jawab. Karena itu, klien sebaiknya menerima pesan error umum, sedangkan detailnya dicatat pada log server.

### 6. Mengapa rahasia harus dibaca dari lingkungan?

Rahasia seperti password database dan JWT secret sebaiknya disimpan dalam environment variable agar tidak ditulis langsung di dalam kode program. Cara ini membantu menjaga kerahasiaan data dan mengurangi risiko kebocoran ketika kode diunggah ke repository.

## 10. Kesimpulan

Pada Pertemuan 11, aplikasi REST API Sistem Perpustakaan dikembangkan dengan menambahkan beberapa lapisan keamanan. Implementasi meliputi Helmet, CORS, rate limiting, pembatasan ukuran request body, request ID, dan validasi input.

Pengujian menunjukkan bahwa fitur keamanan dan validasi berjalan sesuai dengan skenario yang telah dilakukan. Dengan penerapan tersebut, API menjadi lebih terkontrol dan memiliki perlindungan tambahan terhadap berbagai risiko keamanan.

## 11. Bukti Pengujian

Bukti pengujian disimpan dalam folder `bukti-testing` dan berisi tangkapan layar hasil pengujian endpoint, validasi input, CORS, serta rate limiting.