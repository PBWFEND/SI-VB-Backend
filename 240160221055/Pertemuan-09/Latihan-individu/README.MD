# Latihan Individu – Backend Perpustakaan

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B

## 1. Deskripsi Proyek

Proyek ini merupakan pengembangan REST API untuk sistem informasi perpustakaan menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

Pada latihan individu ini, pengembangan difokuskan pada penambahan NIM sebagai identitas unik kedua pengguna, validasi format dan tipe data, serta penerapan keamanan password menggunakan hashing dan salt.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- `node:crypto` (scrypt, randomBytes, timingSafeEqual)
- Node.js Test Runner
- tsx

## 3. Instalasi dan Menjalankan Proyek

### 3.1 Clone Repository

```bash
git clone <URL_REPOSITORY>
cd Latihan-individu
```

### 3.2 Instalasi Dependency

```bash
npm install
```

### 3.3 Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Isi konfigurasi:

```env
DATABASE_URL="file:./dev.db"
```

### 3.4 Membuat Database

```bash
npx prisma db push --config prisma7.config.ts
```

### 3.5 Generate Prisma Client

```bash
npx prisma generate --config prisma7.config.ts
```

### 3.6 Menjalankan Seed Data

```bash
npx prisma db seed --config prisma7.config.ts
```

Seed data menyediakan data awal berupa buku, pengguna, dan peminjaman.

Password default pengguna hasil seed adalah `Password123!`. Untuk mengubahnya, tambahkan variabel `SEED_DEFAULT_PASSWORD` pada `.env` sebelum menjalankan seed.

### 3.7 Menjalankan Server

Mode pengembangan:

```bash
npm run dev
```

Menjalankan server:

```bash
npm start
```

Server berjalan pada:

```text
http://localhost:3000
```

## 4. Daftar Endpoint API

### 4.1 Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa status server |

### 4.2 Manajemen Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/buku` | Menampilkan seluruh buku |
| GET | `/buku/:id` | Menampilkan buku berdasarkan ID |
| POST | `/buku` | Menambahkan buku |
| PATCH | `/buku/:id` | Memperbarui data buku |
| DELETE | `/buku/:id` | Menghapus buku |

Endpoint GET `/buku` mendukung filter berdasarkan penulis dan stok.

### 4.3 Manajemen Pengguna

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pengguna` | Menampilkan seluruh pengguna |
| POST | `/pengguna` | Mendaftarkan pengguna baru |
| POST | `/pengguna/login` | Melakukan login pengguna |

### 4.4 Manajemen Peminjaman

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/pinjaman` | Menampilkan data peminjaman |
| POST | `/pinjaman` | Membuat peminjaman |
| PATCH | `/pinjaman/:id/kembali` | Mengembalikan buku |

Endpoint GET `/pinjaman` mendukung filter status `aktif` dan `selesai`.

## 5. Implementasi Latihan Individu

### 5.1 Penambahan NIM sebagai Identitas Unik Kedua

Field `nim` ditambahkan pada model `Pengguna` di `prisma/schema.prisma` dengan atribut `@unique`.

```prisma
model Pengguna {
  id           Int        @id @default(autoincrement())
  nama         String
  email        String     @unique
  nim          String     @unique
  passwordHash String
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  pinjaman     Pinjaman[]
}
```

NIM digunakan sebagai identitas unik kedua selain email. Validasi format NIM dilakukan menggunakan regular expression:

```typescript
const NIM_REGEX = /^\d{8,15}$/;
```

Ketentuan validasi NIM:

- NIM wajib berupa teks.
- NIM harus terdiri dari 8 sampai 15 digit angka.
- NIM tidak boleh kosong.
- NIM tidak boleh sama dengan pengguna lain.

Respons validasi:

- HTTP 400 jika format atau tipe NIM tidak valid.
- HTTP 409 jika NIM sudah terdaftar.
- HTTP 409 jika email sudah terdaftar.

### 5.2 Implementasi Hashing dan Salt Password

Password tidak disimpan dalam bentuk teks biasa (*plaintext*). Sistem menggunakan algoritma `scrypt` dari modul `node:crypto`.

Proses pembuatan password hash:

1. Sistem menghasilkan salt acak menggunakan `randomBytes(16)`.
2. Salt dikonversi menjadi format hexadecimal.
3. Password dan salt diproses menggunakan algoritma `scrypt`.
4. Proses menghasilkan derived key sepanjang 64 byte.
5. Hasil proses disimpan sebagai `passwordHash` di database.

Format penyimpanan:

```text
scrypt:salt:derivedKey
```

Setiap password yang sama dapat menghasilkan hash berbeda karena menggunakan salt acak.

### 5.3 Proses Verifikasi Login

Ketika pengguna melakukan login, sistem menjalankan proses berikut:

1. Sistem menerima email dan password.
2. Sistem memvalidasi tipe dan format input.
3. Sistem mencari pengguna berdasarkan email.
4. Jika email ditemukan, sistem mengambil salt dari `passwordHash`.
5. Password yang dimasukkan diproses kembali menggunakan `scrypt`.
6. Hasil proses dibandingkan dengan hash yang tersimpan menggunakan `timingSafeEqual`.
7. Jika sesuai, login berhasil dengan HTTP 200.
8. Jika tidak sesuai, login ditolak dengan HTTP 401.

Jika email tidak ditemukan, sistem menjalankan `verifyDummyPassword()` sebelum memberikan respons gagal.

Pesan kegagalan untuk email tidak terdaftar dan password salah dibuat sama, yaitu:

```text
Email atau password salah
```

### 5.4 Alasan Hash Tidak Boleh Menjadi Pengganti Password pada Response

`passwordHash` tidak boleh dikirim dalam response API karena hash tetap merupakan informasi sensitif.

Meskipun hash tidak dapat langsung dikembalikan menjadi password asli, pihak yang memperoleh hash dapat mencoba melakukan serangan *brute force* atau menebak password secara offline.

Oleh karena itu, sistem menerapkan beberapa langkah:

- Password asli tidak disimpan di database.
- `passwordHash` hanya digunakan untuk proses verifikasi login.
- `passwordHash` tidak dikirim kepada pengguna melalui response.
- Salt juga tidak dikirim kepada pengguna.
- Response hanya menampilkan informasi publik seperti ID, nama, email, dan NIM.

Implementasi ini menggunakan `penggunaPublicSelect` untuk membatasi field pengguna yang diambil pada endpoint publik. Pada proses login, `passwordHash` hanya diambil untuk keperluan verifikasi dan tidak disertakan dalam response.

## 6. Sequence Diagram

### 6.1 Registrasi — Pembuatan Salt & Penyimpanan Hash

Diagram berikut menggambarkan proses registrasi pengguna, mulai dari validasi data, pembuatan salt secara acak menggunakan `randomBytes(16)`, pembentukan password hash menggunakan algoritma `scrypt`, hingga penyimpanan hash ke database.

![Registrasi — Pembuatan Salt & Penyimpanan Hash](docs/diagrams/registrasi-pembuatan-salt.svg)

### 6.2 Login — Verifikasi Password Menggunakan Salt Tersimpan

Diagram berikut menggambarkan proses login pengguna, mulai dari pencarian email, pengambilan salt yang tersimpan bersama password hash, pemrosesan password menggunakan `scrypt`, hingga verifikasi menggunakan `timingSafeEqual`.

![Login — Verifikasi Password Menggunakan Salt Tersimpan](docs/diagrams/login-verifikasi-password.svg)

## 7. Pengujian

Pengujian dilakukan menggunakan Node.js Test Runner melalui file:

```text
tests/auth-and-nim.test.ts
```

Untuk menjalankan pengujian, gunakan perintah:

```bash
npm test
```

### 7.1 Skenario Pengujian

| No. | Skenario Pengujian | Hasil yang Diharapkan |
|---|---|---|
| 1 | Salt untuk password yang sama | Menghasilkan hash berbeda |
| 2 | Verifikasi password benar dan salah | `true` dan `false` |
| 3 | Registrasi dengan NIM valid | HTTP 201 |
| 4 | NIM dan email sudah terdaftar | HTTP 409 |
| 5 | Format NIM tidak valid | HTTP 400 |
| 6 | Tipe field NIM keliru | HTTP 400 |
| 7 | Login dengan email dan password benar | HTTP 200 |
| 8 | Login dengan password salah | HTTP 401 |
| 9 | Login dengan email tidak terdaftar | HTTP 401 |
| 10 | Login dengan tipe field keliru | HTTP 400 |
| 11 | Response pengguna dan peminjaman | Tidak membocorkan passwordHash |

Pengujian juga memeriksa bahwa response registrasi dan login tidak mengandung field `password`, `passwordHash`, maupun `salt`.

### 7.2 Hasil Pengujian

Pengujian telah dijalankan menggunakan perintah:

```bash
npm test
```

Hasil pengujian:

| Keterangan | Hasil |
|---|---:|
| Total pengujian | 10 |
| Berhasil (*Pass*) | 10 |
| Gagal (*Fail*) | 0 |
| Dibatalkan (*Cancelled*) | 0 |
| Dilewati (*Skipped*) | 0 |
| Todo | 0 |
| Durasi | 1,98 detik |

**Status: Seluruh pengujian berhasil.**

Berdasarkan hasil pengujian, seluruh skenario yang telah dibuat berjalan sesuai hasil yang diharapkan, meliputi:

1. Menghasilkan salt unik berbeda untuk password yang sama.
2. Mendaftarkan pengguna dengan NIM valid tanpa membocorkan hash.
3. Menolak duplikat NIM dan duplikat email dengan HTTP 409.
4. Menolak format NIM tidak valid dengan HTTP 400.
5. Menolak tipe field NIM keliru dengan HTTP 400.
6. Memastikan login benar mengembalikan HTTP 200 tanpa passwordHash atau salt.
7. Memastikan login salah mengembalikan HTTP 401 dengan pesan generik.
8. Memastikan email tidak terdaftar mengembalikan HTTP 401 dengan pesan generik yang sama.
9. Menolak tipe field login yang keliru dengan HTTP 400.
10. Memastikan GET `/pengguna` dan GET `/pinjaman` tidak membocorkan hash.

## 8. Kesimpulan

Berdasarkan pengembangan dan pengujian yang telah dilakukan, sistem telah dilengkapi dengan NIM sebagai identitas unik kedua pengguna serta validasi format dan tipe data NIM.

Sistem juga telah menerapkan mekanisme keamanan password menggunakan algoritma `scrypt` dengan salt acak, serta verifikasi password menggunakan `timingSafeEqual`.

Selain itu, informasi sensitif seperti password dan passwordHash tidak disertakan dalam response API. Pengujian telah dilakukan terhadap 10 skenario dan seluruhnya berhasil dengan hasil 10 *pass* dan 0 *fail*.

Dengan demikian, pengembangan latihan individu telah memenuhi kebutuhan penambahan identitas unik kedua, validasi data, keamanan password, dan dokumentasi proses autentikasi.