# Output Pembelajaran — Tugas Test Suite Endpoint Utama

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B  

## 1. Deskripsi Proyek

Proyek ini merupakan pengembangan test suite untuk menguji endpoint utama pada Mini Project Perpustakaan berbasis REST API.

Pengujian dilakukan untuk memastikan setiap endpoint dapat berjalan sesuai fungsinya, mampu menangani input yang tidak valid, memberikan response error dengan format yang konsisten, serta menghasilkan output yang sama ketika skenario pengujian dijalankan kembali dari kondisi awal.

Pengujian menggunakan **Node.js Test Runner** dengan bantuan `tsx`, sehingga seluruh test dapat dijalankan langsung melalui terminal tanpa menggunakan Postman.

## 2. Teknologi yang Digunakan

- Node.js
- TypeScript
- Express.js
- Prisma ORM
- SQLite
- Node.js Test Runner
- tsx
- Assert (Node.js)

## 3. Struktur Pengujian

Pengujian dibagi menjadi lima file utama:

| File | Jumlah Test | Keterangan |
|---|---:|---|
| `tests/auth.test.ts` | 5 | Pengujian autentikasi |
| `tests/buku.test.ts` | 10 | Pengujian manajemen buku |
| `tests/pengguna.test.ts` | 6 | Pengujian manajemen pengguna |
| `tests/pinjaman.test.ts` | 8 | Pengujian peminjaman dan pengembalian |
| `tests/contract-determinism.test.ts` | 3 | Pengujian health, kontrak response, dan determinisme |
| **Total** | **32** | **5 test suite** |

Selain itu, terdapat folder helper yang digunakan untuk mendukung proses pengujian:

- `tests/helpers/test-env.ts` – Mengatur konfigurasi environment untuk pengujian.
- `tests/helpers/test-utils.ts` – Menyediakan fungsi bantuan seperti menjalankan server, melakukan request API, mereset database, dan memeriksa kontrak response error.

## 4. Daftar Endpoint dan Skenario Pengujian

### A. Autentikasi (`auth.test.ts`)

Endpoint yang diuji:
- `POST /auth/register`
- `POST /auth/login`

Skenario pengujian:
1. Register berhasil dengan data pengguna baru.
2. Register ditolak ketika format email tidak valid.
3. Register ditolak ketika email sudah terdaftar.
4. Login berhasil dan mengembalikan token serta data akun.
5. Login ditolak ketika password salah.

**Hasil:** 5 test berhasil.

### B. Manajemen Buku (`buku.test.ts`)

Endpoint yang diuji:
- `GET /api/buku`
- `GET /api/buku/:id`
- `POST /api/buku`
- `PATCH /api/buku/:id`
- `DELETE /api/buku/:id`

Skenario pengujian:
1. Mengambil daftar seluruh buku.
2. Mengambil detail buku berdasarkan ID.
3. Menambahkan buku baru sebagai staf.
4. Memperbarui data stok buku.
5. Menghapus buku.
6. Menolak judul buku yang lebih dari 100 karakter.
7. Menolak parameter ID yang bukan angka.
8. Mengembalikan status 404 ketika buku tidak ditemukan.
9. Menolak penambahan buku tanpa token autentikasi.
10. Menolak akses pengguna biasa yang tidak memiliki role staf.

**Hasil:** 10 test berhasil.

### C. Manajemen Pengguna (`pengguna.test.ts`)

Endpoint yang diuji:
- `GET /pengguna`
- `POST /pengguna`

Skenario pengujian:
1. Mengambil daftar pengguna sebagai staf tanpa menampilkan `passwordHash`.
2. Menambahkan pengguna baru sebagai staf.
3. Menolak email dengan format tidak valid.
4. Menolak email yang sudah terdaftar.
5. Menolak akses pengguna biasa terhadap daftar pengguna.
6. Menolak penambahan pengguna dengan nama kosong.

**Hasil:** 6 test berhasil.

### D. Peminjaman dan Pengembalian (`pinjaman.test.ts`)

Endpoint yang diuji:
- `GET /pinjaman`
- `POST /pinjaman`
- `PATCH /pinjaman/:id/kembali`

Skenario pengujian:
1. Mencatat peminjaman buku dan memastikan stok berkurang.
2. Mengembalikan buku sebagai staf dan memastikan stok bertambah.
3. Mengambil daftar peminjaman sebagai staf.
4. Menolak peminjaman dengan `bukuId` bernilai non-positif.
5. Menolak permintaan peminjaman dengan body kosong.
6. Mengembalikan status 404 ketika buku tidak ditemukan.
7. Menolak peminjaman ketika stok buku habis.
8. Menolak pengembalian buku yang sudah pernah dikembalikan.

**Hasil:** 8 test berhasil.

### E. Kontrak Response, Health, dan Determinisme (`contract-determinism.test.ts`)

Skenario pengujian:
1. Memastikan endpoint `GET /health` mengembalikan status OK dan header `X-Request-Id`.
2. Memeriksa kontrak response error yang mencakup status HTTP, kode error, details, dan request ID.
3. Menjalankan ulang skenario pengujian dari kondisi awal dan memastikan output yang dihasilkan identik.

**Hasil:** 3 test berhasil.

## 5. Penerapan Pengujian

Beberapa pendekatan yang diterapkan dalam test suite ini adalah:

### Positive Testing

Digunakan untuk memastikan endpoint dapat menjalankan fungsi sesuai harapan ketika menerima input yang valid.

Contohnya:
- Register dan login dengan data yang benar.
- Menambahkan dan memperbarui data buku.
- Menambahkan pengguna baru.
- Melakukan peminjaman dan pengembalian buku.

### Negative Testing

Digunakan untuk memastikan sistem dapat menangani input atau kondisi yang tidak sesuai.

Contohnya:
- Format email tidak valid.
- Email duplikat.
- Nama pengguna kosong.
- ID buku tidak valid atau tidak ditemukan.
- Stok buku habis.
- Token tidak tersedia.
- Role pengguna tidak memiliki izin akses.

### Response Contract Testing

Memastikan response error memiliki struktur yang sesuai, seperti:
- HTTP status code.
- `code` sebagai identitas jenis error.
- `details` sebagai informasi tambahan.
- `requestId` sebagai identitas request.

### Determinism Testing

Pengujian dilakukan dengan menjalankan ulang skenario dari kondisi database awal. Hasil dari kedua proses kemudian dibandingkan untuk memastikan output tetap konsisten.

### Database Reset

Database pengujian diatur ulang sebelum setiap test menggunakan fungsi `resetAndSeed()`. Dengan demikian, setiap test mendapatkan kondisi awal yang sama dan tidak bergantung pada perubahan data dari test sebelumnya.

## 6. Cara Menjalankan Pengujian

Pastikan Node.js sudah terpasang dan terminal berada di dalam folder proyek.

### Langkah 1 – Install Dependency

```bash
npm install
```

### Langkah 2 – Menjalankan Seluruh Test

```bash
npm test
```

Perintah tersebut menjalankan seluruh lima file pengujian secara berurutan dengan konfigurasi `--test-concurrency=1`.

### Langkah 3 – Memeriksa TypeScript

```bash
npm run typecheck
```

Perintah ini digunakan untuk memeriksa kesalahan tipe pada kode TypeScript tanpa menghasilkan file output JavaScript.

## 7. Hasil Pengujian

Pengujian telah dilakukan menggunakan terminal PowerShell pada Windows.

### A. Hasil `npm install`

Dependency berhasil diperiksa dan dipasang.

```text
up to date, audited 271 packages in 6s

4 vulnerabilities (3 high, 1 critical)
```

Catatan: proses instalasi berhasil, tetapi npm melaporkan empat kerentanan dependency. Informasi tersebut perlu ditinjau lebih lanjut melalui `npm audit`.

### B. Hasil `npm test`

Seluruh test berhasil dijalankan tanpa kegagalan.

| Test Suite | Total Test | Berhasil | Gagal |
|---|---:|---:|---:|
| Autentikasi | 5 | 5 | 0 |
| Manajemen Buku | 10 | 10 | 0 |
| Kontrak Response, Health, dan Determinisme | 3 | 3 | 0 |
| Manajemen Pengguna | 6 | 6 | 0 |
| Peminjaman dan Pengembalian | 8 | 8 | 0 |
| **Total** | **32** | **32** | **0** |

Ringkasan output terminal:

```text
ℹ tests 32
ℹ suites 5
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

Pengujian `npm test` dijalankan sebanyak **dua kali**. Kedua proses menghasilkan 32 test berhasil dan 0 test gagal. Hal ini menunjukkan bahwa rangkaian pengujian dapat dijalankan kembali dengan hasil yang konsisten.

### C. Hasil `npm run typecheck`

Pemeriksaan TypeScript berhasil diselesaikan tanpa menampilkan error.

```text
> 240160221055-rasya-putri-ramadhani-tugas2@2.0.0 typecheck
> tsc --noEmit
```

Tidak ditemukan kesalahan tipe TypeScript pada saat pemeriksaan.

## 8. Kesimpulan

Berdasarkan hasil pengujian yang telah dilakukan, seluruh 32 test pada lima test suite berhasil dijalankan dengan status **pass 32 dan fail 0**.

Pengujian mencakup positive testing, negative testing, pemeriksaan kontrak response error, serta determinisme hasil pengujian. Selain itu, proses pengujian juga memastikan bahwa perubahan data pada satu test tidak memengaruhi kondisi awal test berikutnya.

Pemeriksaan TypeScript melalui `npm run typecheck` juga berhasil diselesaikan tanpa error.

Dengan demikian, test suite ini telah digunakan untuk memeriksa fungsi utama API perpustakaan, validasi input, hak akses pengguna, konsistensi response, dan kestabilan hasil pengujian.