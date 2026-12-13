# Latihan Individu – Testing REST API

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B 

---

## 1. Deskripsi Project

Project ini merupakan pengembangan REST API untuk sistem informasi perpustakaan menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

API ini menyediakan fitur pengelolaan data buku, pengguna, autentikasi, serta transaksi peminjaman dan pengembalian buku.

Pada project ini juga diterapkan beberapa aspek keamanan aplikasi, seperti JWT Authentication, Role-Based Access Control (RBAC), validasi input, Rate Limiting, Helmet, CORS, dan centralized error handling.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JSON Web Token (JWT)
- Helmet
- Express Rate Limit
- Better SQLite3

## 3. Persiapan dan Instalasi

Pastikan Node.js dan npm sudah terpasang di komputer.

### 3.1 Instalasi Dependency

Jalankan perintah berikut pada terminal:

```bash
npm install
```

### 3.2 Konfigurasi Environment

Salin file `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasinya.

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="SECRET_ACAK_MILIK_SENDIRI"
JWT_EXPIRES_IN=15m
ALLOWED_ORIGINS="http://localhost:5173"
NODE_ENV=development
```

Pastikan `JWT_SECRET` memiliki panjang minimal 16 karakter.

### 3.3 Migrasi Database

Jalankan migrasi Prisma:

```bash
npx prisma migrate dev
```

### 3.4 Menjalankan Aplikasi

Mode development:

```bash
npm run dev
```

Menjalankan aplikasi:

```bash
npm start
```

Secara default, server berjalan pada port 3000.

Untuk memeriksa apakah server berjalan dengan baik, akses:

```http
GET http://localhost:3000/health
```

## 4. Daftar Endpoint API

### 4.1 Autentikasi

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |

### 4.2 Pengelolaan Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/buku` | Menampilkan daftar buku |
| GET | `/api/buku/:id` | Menampilkan detail buku |
| POST | `/api/buku` | Menambahkan buku |
| PATCH | `/api/buku/:id` | Memperbarui data buku |
| DELETE | `/api/buku/:id` | Menghapus buku |

### 4.3 Pengelolaan Pengguna

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pengguna` | Menampilkan data pengguna |
| POST | `/pengguna` | Menambahkan pengguna |

### 4.4 Peminjaman Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pinjaman` | Menampilkan data peminjaman |
| POST | `/pinjaman` | Membuat transaksi peminjaman |
| PATCH | `/pinjaman/:id/kembali` | Mengembalikan buku |
| GET | `/staf/pinjaman` | Melihat data peminjaman melalui endpoint staf |

## 5. Fitur dan Validasi

Beberapa fitur yang diterapkan pada API ini meliputi:

1. Autentikasi pengguna menggunakan JWT.
2. Pembatasan akses berdasarkan role pengguna dan staf.
3. Password hashing menggunakan scrypt.
4. Pengelolaan data buku, pengguna, dan peminjaman.
5. Filter buku berdasarkan judul, penulis, dan stok.
6. Filter judul yang tidak membedakan huruf besar dan kecil (case-insensitive).
7. Validasi panjang judul maksimal 100 karakter.
8. Validasi stok buku berupa bilangan bulat tidak negatif (stok boleh 0).
9. Penghapusan buku dengan endpoint DELETE.
10. Penanganan error menggunakan HTTP status dan error code yang konsisten.

## 6. Keamanan dan Ketahanan Aplikasi

Project menerapkan beberapa mekanisme keamanan dan ketahanan aplikasi, yaitu:

- Helmet untuk pengamanan HTTP headers.
- CORS dengan daftar origin yang diizinkan.
- Rate Limiting untuk membatasi jumlah request.
- Batas ukuran request body sebesar 10 KB.
- Validasi environment sebelum aplikasi dijalankan.
- Centralized Error Handling.
- Request ID dan structured logging.
- Redaksi informasi sensitif pada log.
- Graceful Shutdown untuk proses penghentian server.
- Prisma ORM untuk pengelolaan query database.

## 7. Pengujian

Pengujian dilakukan menggunakan Node.js Test Runner dengan menjalankan perintah:

```bash
npm test
```

Total terdapat 16 test yang dikelompokkan menjadi 5 test suites.

### 7.1 Pengujian Endpoint DELETE

Pengujian dilakukan untuk memastikan endpoint `DELETE /api/buku/:id` berjalan sesuai ketentuan.

| Skenario | Hasil yang Diharapkan | Hasil |
|---|---|---|
| Menghapus buku yang tersedia | HTTP 204 | PASS |
| Menghapus buku yang tidak ditemukan | HTTP 404 | PASS |

Pada penghapusan berhasil, dilakukan juga pemeriksaan bahwa data buku benar-benar sudah terhapus.

### 7.2 Pengujian Filter Judul Case-Insensitive

Pengujian dilakukan menggunakan beberapa variasi penulisan judul:

- `laskar`
- `LASKAR`
- `LaSkAr PeLaNgI`

Ketiga variasi tersebut berhasil menemukan buku Laskar Pelangi tanpa membedakan huruf besar dan kecil.

**Hasil: PASS**

### 7.3 Pengujian Perubahan Pesan conflictError

Pesan default pada `conflictError` diubah menjadi:

```text
Terjadi konflik sumber daya (pesan diperbarui)
```

Setelah perubahan pesan, pengujian registrasi dengan email duplikat tetap dijalankan.

Test memeriksa HTTP status 409 dan error code `CONFLICT`, bukan isi teks pesan.

**Hasil: PASS**

Hal ini menunjukkan bahwa perubahan teks pesan tidak memengaruhi pengujian karena assertion menggunakan error code.

### 7.4 Pengujian Validasi Panjang Judul

Pengujian dilakukan untuk memastikan batas maksimal judul buku adalah 100 karakter.

| Panjang Judul | Hasil yang Diharapkan | Hasil |
|---|---|---|
| 100 karakter | HTTP 201 | PASS |
| 101 karakter | HTTP 400 | PASS |

Judul sepanjang 101 karakter ditolak dengan error code `VALIDATION_ERROR`, sedangkan judul tepat 100 karakter berhasil ditambahkan.

### 7.5 Eksperimen Perubahan Aturan Stok

Pengujian dilakukan dengan mengubah sementara aturan validasi stok dari:

```typescript
value >= 0
```

Menjadi:

```typescript
value > 0
```

Setelah perubahan dilakukan, perintah `npm test` dijalankan.

Hasil pengujian menunjukkan:

| Keterangan | Hasil |
|---|---:|
| Total test | 16 |
| PASS | 15 |
| FAIL | 1 |

Test yang gagal adalah:

```text
menerima pembuatan buku baru dengan stok 0
```

Kegagalan terjadi karena API memberikan HTTP 400, sedangkan test mengharapkan HTTP 201.

Hal tersebut terjadi karena aturan `> 0` tidak lagi memperbolehkan stok bernilai 0.

Setelah itu, aturan validasi dikembalikan menjadi:

```typescript
value >= 0
```

Pengujian dijalankan kembali dengan hasil:

| Keterangan | Hasil |
|---|---:|
| Total test | 16 |
| PASS | 16 |
| FAIL | 0 |

**Kesimpulan:** perubahan aturan stok memengaruhi hasil validasi. Setelah aturan dikembalikan, seluruh pengujian kembali berhasil.

### 7.6 Pengujian npm test Dua Kali Berturut-turut

Untuk memastikan pengujian berjalan konsisten, perintah `npm test` dijalankan dua kali berturut-turut.

Hasil pengujian pertama:

```text
tests 16
suites 5
pass 16
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 5787.0876
```

Hasil pengujian kedua:

```text
tests 16
suites 5
pass 16
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 5092.5231
```

Perbandingan hasil:

| Keterangan | Test Pertama | Test Kedua |
|---|---:|---:|
| Total Test | 16 | 16 |
| Test Suites | 5 | 5 |
| PASS | 16 | 16 |
| FAIL | 0 | 0 |
| Skipped | 0 | 0 |
| Durasi | 5,787 detik | 5,093 detik |

**Kesimpulan:** kedua pengujian menghasilkan jumlah test dan status yang sama. Seluruh test berhasil tanpa kegagalan. Perbedaan durasi eksekusi masih dalam kondisi normal.

## 8. Ringkasan Hasil Pengujian

Berdasarkan seluruh pengujian yang telah dilakukan, diperoleh hasil sebagai berikut:

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Endpoint DELETE dengan status 204 dan 404 | PASS |
| 2 | Filter judul case-insensitive | PASS |
| 3 | Perubahan pesan conflictError | PASS |
| 4 | Validasi judul 101 karakter | PASS |
| 5 | Eksperimen perubahan aturan stok | Berhasil dibuktikan |
| 6 | npm test dua kali berturut-turut | PASS |

Pada kondisi akhir, setelah aturan stok dikembalikan menjadi `>= 0`, seluruh 16 test berhasil dijalankan dengan 0 kegagalan.

## 9. Struktur Project

```text
Latihan-individu/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── config/
│   ├── controllers/
│   ├── errors/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   └── utils/
├── app.ts
├── client.ts
├── server.ts
├── test-all.ts
├── test-env.ts
├── prisma7.config.ts
├── package.json
├── package-lock.json
├── .env.example
└── README.md
```

## 10. Kesimpulan

Berdasarkan implementasi dan pengujian yang telah dilakukan, REST API Perpustakaan telah memenuhi enam instruksi pengembangan dan pengujian pada latihan individu.

Pengujian menunjukkan bahwa endpoint DELETE berjalan sesuai status yang diharapkan, filter judul dapat digunakan tanpa membedakan huruf besar dan kecil, validasi panjang judul berjalan dengan benar, serta perubahan aturan stok dapat memengaruhi hasil pengujian sesuai kondisi yang diterapkan.

Selain itu, pengujian `npm test` yang dijalankan dua kali berturut-turut menghasilkan 16 test PASS dan 0 FAIL.

Dengan demikian, implementasi akhir telah dikembalikan ke aturan stok yang benar dan seluruh pengujian otomatis berhasil dijalankan.