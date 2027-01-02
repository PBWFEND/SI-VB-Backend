# Mini Project Backend — JWT dan Authorization

**Nama:** Putri Indra
**NIM:** 240160221034
**Mata Kuliah:** Praktikum Backend
**Pertemuan:** 10

## Deskripsi

Proyek ini merupakan pengembangan REST API dengan fitur Authentication dan Authorization menggunakan JSON Web Token (JWT).

Setelah pengguna berhasil login, sistem akan menghasilkan access token yang digunakan untuk mengakses endpoint yang dilindungi. Middleware digunakan untuk memverifikasi token dan membatasi akses berdasarkan role pengguna.

## Teknologi yang Digunakan

- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- SQLite
- JSON Web Token (JWT)
- better-sqlite3

## Fitur

1. Registrasi pengguna.
2. Login menggunakan email dan password.
3. Password disimpan dalam bentuk hash.
4. Pembuatan access token JWT setelah login berhasil.
5. Verifikasi token menggunakan middleware.
6. Pembatasan akses berdasarkan role pengguna.
7. Pengelolaan akses untuk role mahasiswa dan dosen.

## Konfigurasi

Buat file `.env` berdasarkan `.env.example`.

Contoh konfigurasi `.env.example`:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3010
JWT_SECRET="GANTI_DENGAN_SECRET_RANDOM_LOKAL_MINIMAL_32_BYTE"
```

JWT_SECRET harus menggunakan secret acak yang aman dengan panjang minimal 32 byte. Jangan membagikan atau mengunggah file `.env` ke repository.

## Cara Menjalankan Proyek

1. Install dependency:

```bash
npm install
```

2. Generate Prisma Client:

```bash
npx prisma generate
```

3. Jalankan migrasi database:

```bash
npx prisma migrate dev
```

4. Jalankan server:

```bash
node --experimental-strip-types server.ts
```

Server berjalan pada:

`http://localhost:3010`

## Daftar Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |
| GET | `/protected/me` | Melihat profil pengguna yang login |
| GET | `/protected/pengguna` | Melihat daftar pengguna khusus dosen |

## Aturan Authentication dan Authorization

- Pengguna harus login untuk memperoleh access token.
- Access token digunakan melalui header Authorization dengan format Bearer Token.
- Token memiliki masa berlaku 15 menit.
- Token diverifikasi melalui middleware sebelum mengakses endpoint protected.
- Registrasi publik secara otomatis memberikan role mahasiswa.
- Pengguna tidak dapat menentukan role dosen melalui registrasi publik.
- Role dosen dapat mengakses daftar pengguna.
- Role mahasiswa tidak memiliki izin untuk mengakses daftar pengguna.

## Pengujian API

Pengujian dilakukan menggunakan Postman dengan hasil sebagai berikut:

| Pengujian | Hasil yang Diharapkan |
|---|---|
| Registrasi berhasil | 201 Created |
| Registrasi dengan role injection | 400 Bad Request |
| Login berhasil | 200 OK |
| Login dengan password salah | 401 Unauthorized |
| Registrasi email duplikat | 409 Conflict |
| Registrasi email tidak valid | 400 Bad Request |
| Mengakses `/protected/me` dengan token valid | 200 OK |
| Mengakses `/protected/me` tanpa token | 401 Unauthorized |
| Mengakses `/protected/me` dengan token tidak valid | 401 Unauthorized |
| Mahasiswa mengakses `/protected/pengguna` | 403 Forbidden |
| Dosen mengakses `/protected/pengguna` | 200 OK |

## Kesimpulan

Melalui proyek ini, saya mempelajari penggunaan JWT untuk authentication, middleware untuk memverifikasi access token, serta authorization untuk membatasi akses berdasarkan role pengguna.

Dengan penerapan tersebut, API dapat membedakan pengguna yang sudah terautentikasi dan pengguna yang memiliki izin untuk mengakses suatu resource.

## Bukti Pengujian

Dokumentasi screenshot pengujian API disimpan di folder `bukti-Testing`.

## Penggunaan AI

AI digunakan sebagai alat bantu dalam memahami konsep JWT,
middleware, dan authorization, serta membantu proses
penyusunan dan pemeriksaan kode. Implementasi dan pengujian
tetap dilakukan secara mandiri oleh saya.
