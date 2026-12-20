# Mini Project Backend — Authentication

**Nama:** Putri Indra  
**NIM:** 240160221034  
**Mata Kuliah:** Praktikum Backend

## Deskripsi

Proyek ini merupakan REST API sederhana untuk registrasi dan login pengguna. Password diproses menggunakan password hashing sebelum disimpan ke database. API dibuat menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

## Teknologi

- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- SQLite

## Struktur Folder

```text
Pertemuan 9/
├── prisma/
│   ├── migrations/
│   ├── generated/
│   └── schema.prisma
├── src/
│   ├── routes/
│   │   ├── buku.routes.ts
│   │   └── auth.routes.ts
│   ├── controller/
│   │   ├── buku.controller.ts
│   │   └── auth.controller.ts
│   └── service/
│       ├── buku.service.ts
│       └── auth.service.ts
├── .env
├── .env.example
├── .gitignore
├── app.ts
├── server.ts
├── prisma.config.ts
├── package.json
└── README.md
```

## Menjalankan Proyek

Jalankan perintah berikut dari direktori Pertemuan 9.

1. Install dependency:

   ```bash
   npm install
   ```

2. Siapkan file `.env` berdasarkan `.env.example`.

3. Jalankan migrasi database:

   ```bash
   npx prisma migrate dev
   ```

4. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

5. Jalankan server:

   ```bash
   npm start
   ```

Server berjalan pada:

`http://localhost:3008`

## Endpoint Authentication

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan pengguna baru |
| POST | `/auth/login` | Memverifikasi email dan password pengguna |

## Contoh Request

### Register

`POST /auth/register`

```json
{
  "nim": "240160221034",
  "nama": "Putri Tes",
  "email": "putri@example.test",
  "password": "password-kuat-123"
}
```

Register yang berhasil menghasilkan status `201 Created` dan mengembalikan profil publik pengguna. Password dan hash password tidak dikirim dalam response.

### Login

`POST /auth/login`

```json
{
  "email": "putri@example.test",
  "password": "password-kuat-123"
}
```

Login dengan kredensial yang benar menghasilkan status `200 OK`. Jika email tidak ditemukan atau password salah, API mengembalikan status `401 Unauthorized` dengan pesan yang sama.

## Password Hashing

Password tidak disimpan dalam bentuk teks biasa. Implementasi menggunakan `scrypt` dari `node:crypto` dengan salt acak.

Nilai pada kolom `passwordHash` disimpan dalam format:

```text
scrypt$salt$derivedKey
```

Saat login, server menghitung ulang derived key dari password yang dikirim dan membandingkannya dengan nilai tersimpan. Response API hanya mengembalikan profil publik, bukan password atau hash password.

## Validasi dan Penanganan Error

| Kondisi | Status | Keterangan |
|---|---|---|
| Register berhasil | `201 Created` | Akun baru berhasil dibuat |
| Login berhasil | `200 OK` | Kredensial valid |
| Input tidak valid atau field wajib kosong | `400 Bad Request` | Request tidak memenuhi validasi |
| Email atau password salah | `401 Unauthorized` | Kredensial tidak valid |
| Email atau NIM sudah digunakan | `409 Conflict` | Terjadi konflik dengan akun yang sudah ada |
| Error tak terduga | `500 Internal Server Error` | Server gagal memproses request |

Pesan login gagal dibuat sama untuk email yang tidak terdaftar dan password yang salah agar response tidak membocorkan keberadaan akun.

## Arsitektur

Proyek menggunakan arsitektur berlapis:

- **Routes:** Memetakan endpoint authentication.
- **Controller:** Memvalidasi request dan menentukan status serta response.
- **Service:** Mengelola password hashing, verifikasi password, dan operasi database.
- **Prisma:** Menghubungkan aplikasi dengan database SQLite.

Alur request:

```text
Request → auth.routes.ts → auth.controller.ts
        → auth.service.ts → Prisma → SQLite
```

## Hasil Pengujian Endpoint

Pengujian dilakukan menggunakan Postman pada server `http://localhost:3008`.

| No. | Skenario | Hasil |
|---:|---|---|
| 1 | Register berhasil | `201 Created` |
| 2 | Login berhasil | `200 OK` |
| 3 | Login dengan password salah | `401 Unauthorized` |
| 4 | Register dengan password kurang dari 8 karakter | `400 Bad Request` |
| 5 | Register dengan NIM duplikat | `409 Conflict` |
| 6 | Register dengan email duplikat dan NIM baru | `409 Conflict` |
| 7 | Register dengan format email tidak valid | `400 Bad Request` |
| 8 | Register tanpa password | `400 Bad Request` |
| 9 | Login tanpa password | `400 Bad Request` |
| 10 | Login tanpa email | `400 Bad Request` |
| 11 | Login dengan email yang belum terdaftar | `401 Unauthorized` |
| 12 | Register dengan body object kosong `{}` | `400 Bad Request` |
| 13 | Register dengan body array `[]` | `400 Bad Request` |
| 14 | Register dengan tipe password berupa angka | `400 Bad Request` |

Pengujian body kosong, array, dan tipe password yang keliru merupakan pemeriksaan tambahan untuk memastikan API menolak input yang tidak valid.

## Bukti Pengujian

Screenshot hasil pengujian disimpan pada folder bukti pengujian dengan nama file berikut:

```text
01-register-password-kurang-dari-8.png
02-register-berhasil.png
03-login-berhasil.png
04-login-password-salah.png
05-register-nim-duplikat.png
06-register-email-duplikat.png
07-register-email-tidak-valid.png
08-register-password-kosong.png
09-login-password-kosong.png
10-login-email-kosong.png
11-login-email-belum-terdaftar.png
12-register-body-kosong.png
13-register-body-array.png
14-register-tipe-field-salah.png
```

## Keamanan dan Batasan

- Password asli tidak disimpan dalam database.
- Password dan hash password tidak dikirim dalam response.
- Login gagal menggunakan pesan umum.
- Database menerapkan unique constraint untuk NIM dan email.
- Implementasi ini berfokus pada register dan login. Session, JWT, dan authorization dibahas pada pertemuan berikutnya.
