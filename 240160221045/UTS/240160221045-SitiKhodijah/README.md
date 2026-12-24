# UTS Mini Project Backend — Sistem Perpustakaan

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
├── prisma/
│   ├── migrations/
│   ├── generated/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── buku.controller.ts
│   │   └── auth.controller.ts
│   ├── routes/
│   │   ├── buku.routes.ts
│   │   └── auth.routes.ts
│   └── service/
│       ├── buku.service.ts
│       └── auth.service.ts
├── bukti-UTS/
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── package.json
├── prisma.config.ts
├── README.md
├── server.ts
└── tsconfig.json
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
- **Client:** Mengatur kone