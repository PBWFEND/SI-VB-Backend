# UTS Mini Project Backend Ã¢â‚¬â€ Sistem Perpustakaan

**Nama:** Siti Khodijah  
**NIM:** 240160221045  
**Mata Kuliah:** Praktikum Backend

## 1. Deskripsi

Aplikasi REST API sederhana untuk mengelola data buku pada sistem perpustakaan. Aplikasi ini dikembangkan menggunakan Node.js, Express 5, TypeScript, Prisma ORM 7, dan SQLite.

Pada pengembangan selanjutnya, aplikasi dilengkapi dengan fitur autentikasi pengguna berupa Register dan Login. Fitur ini memungkinkan pengguna membuat akun dan melakukan login menggunakan email dan password.

## 2. Teknologi yang Digunakan

- Node.js 20+
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- LibSQL Adapter
- Scrypt untuk hashing password

## 3. Struktur Proyek

```text
Pertemuan_8/
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ prisma/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ migrations/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ generated/
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ schema.prisma
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ src/
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ controller/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ buku.controller.ts
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ auth.controller.ts
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ routes/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ buku.routes.ts
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ auth.routes.ts
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ service/
Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ buku.service.ts
Ã¢â€â€š       Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ auth.service.ts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ bukti-UTS/
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env.example
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .gitignore
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ app.ts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ client.ts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ package.json
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ prisma.config.ts
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ README.md
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ server.ts
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ tsconfig.json
```

## 4. Instalasi dan Menjalankan Proyek

### 4.1 Install Dependencies

Jalankan perintah:

```bash
npm install
```

### 4.2 Konfigurasi Environment

Buat file `.env` berdasarkan file `.env.example`.

Sesuaikan konfigurasi database dan port server dengan konfigurasi proyek.

### 4.3 Migrasi Database

Jalankan perintah berikut untuk menerapkan struktur database:

```bash
npx prisma migrate dev
```

### 4.4 Generate Prisma Client

```bash
npx prisma generate
```

### 4.5 Menjalankan Server

Jalankan aplikasi menggunakan:

```bash
npm run dev
```

Server berjalan pada alamat:

```text
http://localhost:3008
```

Health check dapat diakses melalui:

```text
http://localhost:3008/health
```

## 5. Endpoint API

### 5.1 Health Check

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/health` | Memeriksa kondisi API |

### 5.2 Autentikasi Pengguna

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan akun pengguna |
| POST | `/auth/login` | Melakukan login pengguna |

### 5.3 Pengelolaan Data Buku

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/buku` | Mengambil semua data buku |
| GET | `/api/buku/:id` | Mengambil detail buku berdasarkan ID |
| POST | `/api/buku` | Menambahkan data buku |
| PATCH | `/api/buku/:id` | Mengubah data buku |
| DELETE | `/api/buku/:id` | Menghapus data buku |

## 6. Contoh Request API

### 6.1 Register Pengguna

Endpoint:

```text
POST http://localhost:3008/auth/register
```

Contoh request body:

```json
{
  "nama": "Siti Khodijah",
  "nim": "240160221045",
  "email": "siti.test@example.com",
  "password": "Password123"
}
```

Jika berhasil, server memberikan respons:

```json
{
  "message": "Registrasi berhasil",
  "data": {
    "id": 1,
    "nama": "Siti Khodijah",
    "nim": "240160221045",
    "email": "siti.test@example.com",
    "createdAt": "2026-12-24T07:08:50.929Z"
  }
}
```

Password tidak ditampilkan dalam respons.

### 6.2 Login Pengguna

Endpoint:

```text
POST http://localhost:3008/auth/login
```

Contoh request body:

```json
{
  "email": "siti.test@example.com",
  "password": "Password123"
}
```

Jika berhasil, server memberikan respons:

```json
{
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Siti Khodijah",
    "nim": "240160221045",
    "email": "siti.test@example.com",
    "createdAt": "2026-12-24T07:08:50.929Z"
  }
}
```

### 6.3 Menambahkan Buku

Endpoint:

```text
POST http://localhost:3008/api/buku
```

Contoh request body:

```json
{
  "judul": "Laskar Pelangi",
  "penulis": "Andrea Hirata",
  "tahun": 2005,
  "stok": 10
}
```

### 6.4 Mengubah Stok Buku

Endpoint:

```text
PATCH http://localhost:3008/api/buku/2
```

Contoh request body:

```json
{
  "stok": 15
}
```

### 6.5 Menghapus Buku

```text
DELETE http://localhost:3008/api/buku/2
```

## 7. Arsitektur Aplikasi

Aplikasi menggunakan pemisahan tanggung jawab untuk mempermudah pengelolaan kode.

- **Routes:** Mengatur endpoint API dan menghubungkan request ke controller.
- **Controller:** Menangani request, validasi input, dan memberikan response.
- **Service:** Menangani proses bisnis dan pengolahan data melalui Prisma.
- **Client:** Mengatur koneksi database menggunakan Prisma Adapter.

## 8. Autentikasi JWT dan Authorization

Pada tahap P10, aplikasi dilengkapi autentikasi menggunakan JSON Web Token (JWT) dan pembatasan hak akses berdasarkan role pengguna.

### 8.1 Konfigurasi JWT

Atur konfigurasi berikut pada file `.env`:

- `JWT_SECRET`: Kunci rahasia untuk proses pembuatan dan verifikasi token.
- `JWT_EXPIRES_IN`: Masa berlaku token, menggunakan nilai `15m` (15 menit).

Jangan membagikan file `.env` karena berisi konfigurasi rahasia.

### 8.2 Login dan Pembuatan Token

Endpoint:

`POST http://localhost:3008/auth/login`

Contoh request body:

```json
{
  "email": "email-pengguna",
  "password": "password-pengguna"
}
 ```

### 8.3 Endpoint Terlindungi

Seluruh endpoint berikut memerlukan token JWT melalui header Authorization dengan format:

`Authorization: Bearer <accessToken>`

| Method | Endpoint | Hak Akses |
|---|---|---|
| GET | `/protected/me` | Semua pengguna yang sudah login |
| GET | `/protected/pengguna` | Dosen |
| GET | `/protected/staf` | Staf |

### 8.4 Pembatasan Hak Akses

- **Mahasiswa:** Dapat mengakses profil sendiri.
- **Staf:** Dapat mengakses profil sendiri dan halaman khusus staf.
- **Dosen:** Dapat mengakses profil sendiri dan daftar pengguna.

Role ditentukan oleh sistem dan tidak dapat ditentukan sendiri melalui proses registrasi.

### 8.5 Penanganan Status Autentikasi

- **401 Unauthorized:** Token tidak ditemukan, tidak valid, atau sudah kedaluwarsa.
- **403 Forbidden:** Pengguna sudah terautentikasi, tetapi tidak memiliki hak akses.

### 8.6 Hasil Pengujian

Pengujian dilakukan untuk memastikan proses autentikasi JWT dan pembatasan hak akses berdasarkan role berjalan sesuai ketentuan.

| No. | Skenario Pengujian | Hasil yang Diharapkan | Hasil |
|---|---|---|---|
| 1 | Login menggunakan akun valid | Mendapatkan access token JWT | Berhasil |
| 2 | Mengakses profil menggunakan token valid | Mendapatkan data profil pengguna | Berhasil |
| 3 | Mengakses profil tanpa token | Ditolak dengan status 401 Unauthorized | Berhasil |
| 4 | Mengakses profil menggunakan token tidak valid | Ditolak dengan status 401 Unauthorized | Berhasil |
| 5 | Mahasiswa mengakses endpoint khusus dosen | Ditolak dengan status 403 Forbidden | Berhasil |
| 6 | Dosen mengakses endpoint daftar pengguna | Mendapatkan daftar pengguna | Berhasil |
| 7 | Staf mengakses endpoint khusus staf | Mendapatkan akses ke halaman khusus staf | Berhasil |
| 8 | Staf mengakses endpoint khusus dosen | Ditolak dengan status 403 Forbidden | Berhasil |
| 9 | Registrasi dengan mengirimkan role secara manual | Ditolak oleh sistem | Berhasil |

Berdasarkan hasil pengujian, autentikasi JWT dan pembatasan hak akses berdasarkan role telah berjalan sesuai dengan skenario yang diuji.
## 9. Kesimpulan

Pada tahap P10, aplikasi backend telah menerapkan autentikasi JWT dan authorization berdasarkan role pengguna. Middleware digunakan untuk memeriksa token serta membatasi akses sesuai hak pengguna.

## 10. Penggunaan AI

AI digunakan sebagai alat bantu dalam memahami konsep JWT, proses autentikasi dan otorisasi, serta membantu pemeriksaan kode program dan penyusunan dokumentasi.

Saran yang diberikan AI diterapkan setelah disesuaikan dengan kebutuhan proyek. Implementasi diverifikasi melalui pengujian endpoint, meliputi login, akses tanpa token, token tidak valid, dan pembatasan hak akses berdasarkan role.

Pengujian dilakukan secara langsung pada aplikasi untuk memastikan fitur berjalan sesuai kebutuhan. Informasi sensitif seperti JWT_SECRET, file .env, dan token asli tidak disertakan dalam dokumentasi.

