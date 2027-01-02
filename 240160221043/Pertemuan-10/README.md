# e-Warungku – JWT dan Authorization

## Identitas

- **Nama:** Salwa Ananda Rachmat
- **NIM:** 240160221043
- **Kelas:** SI-VB
- **Proyek:** WarungKu API

## 1. Deskripsi Proyek

**e-Warungku** merupakan aplikasi berbasis REST API yang dikembangkan menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan database SQLite.

Pada Pertemuan 10, proyek ini dikembangkan dengan menambahkan fitur JSON Web Token (JWT) dan Authorization untuk mengamankan endpoint serta membatasi akses pengguna berdasarkan role.

Pengembangan ini merupakan lanjutan dari fitur Authentication pada Pertemuan 9, yang terdiri dari Register, Login, dan Password Hashing, serta tetap mempertahankan fitur CRUD Menu dari mini project UTS.

## 2. Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- Node.js Crypto (`scrypt` dan `timingSafeEqual`)
- JSON Web Token (`jsonwebtoken`)

## 3. Fitur Aplikasi

### A. CRUD Menu

Fitur pengelolaan data menu meliputi:
- Menampilkan seluruh menu.
- Menampilkan menu berdasarkan ID.
- Menambahkan menu.
- Mengubah data menu.
- Menghapus menu.

### B. Authentication

**1. Register**

Endpoint: `POST /auth/register`

Digunakan untuk mendaftarkan pengguna baru dengan data:
- Nama
- Email
- Password

Email harus unik dan password minimal 8 karakter. Password diproses menggunakan algoritma `scrypt` sebelum disimpan ke database.

Pengguna yang baru mendaftar secara otomatis mendapatkan role `mahasiswa`.

**2. Login**

Endpoint: `POST /auth/login`

Digunakan untuk melakukan autentikasi menggunakan email dan password.

Jika proses login berhasil, sistem akan menghasilkan Access Token berupa JWT yang berisi informasi:
- ID pengguna
- Email
- Role pengguna
- Waktu kedaluwarsa token (`exp`)

### C. JWT Authentication

JWT digunakan sebagai mekanisme autentikasi untuk melindungi endpoint tertentu.

Implementasi JWT menggunakan library `jsonwebtoken` dengan konfigurasi:
- Algoritma penandatanganan menggunakan default library.
- Secret key disimpan pada file `.env`.
- Masa berlaku access token selama 15 menit.
- Token dikirim melalui HTTP Authorization Header dengan format `Bearer`.

### D. Authorization Berdasarkan Role

Sistem memiliki tiga role pengguna:

| Role | Hak Akses |
|---|---|
| mahasiswa | Mengakses endpoint profil pengguna |
| dosen | Mengakses endpoint khusus dosen |
| staf | Mengakses endpoint khusus staf |

Pembatasan akses dilakukan menggunakan middleware `authorizeRole` sehingga pengguna hanya dapat mengakses endpoint sesuai dengan role yang dimilikinya.

## 4. Implementasi Middleware

### A. Authentication Middleware

File: `src/middleware/auth.middleware.ts`

Middleware `authenticate` digunakan untuk:
1. Memeriksa keberadaan Authorization Header.
2. Memastikan format token menggunakan Bearer.
3. Memverifikasi token menggunakan `verifyAccessToken`.
4. Memeriksa validitas token termasuk masa kedaluwarsanya.
5. Menyimpan informasi pengguna ke dalam `req.user`.

Jika token tidak ditemukan atau tidak valid, sistem mengembalikan status `401 Unauthorized`.

### B. Role Authorization Middleware

File: `src/middleware/role.middleware.ts`

Middleware `authorizeRole` digunakan untuk memeriksa apakah role pengguna sesuai dengan hak akses endpoint.

Jika role tidak sesuai, sistem mengembalikan status `403 Forbidden`.

## 5. Dokumentasi Endpoint

### A. Authentication

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan pengguna |
| POST | `/auth/login` | Melakukan login dan menghasilkan JWT |

### B. Protected Endpoint

| Method | Endpoint | Hak Akses |
|---|---|---|
| GET | `/protected/me` | Semua pengguna yang sudah login |
| GET | `/protected/pengguna` | Dosen |
| GET | `/protected/staf` | Staf |

Semua endpoint protected membutuhkan Authorization Header dengan format:

`Authorization: Bearer <access_token>`

### C. Contoh Request Register

```json
{
  "nama": "Salwa",
  "email": "salwa@example.com",
  "password": "salwa12345"
}
```

### D. Contoh Request Login

```json
{
  "email": "salwa@example.com",
  "password": "salwa12345"
}
```

### E. Contoh Response Login

```json
{
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Salwa",
    "email": "salwa@example.com",
    "role": "mahasiswa",
    "accessToken": "<JWT_ACCESS_TOKEN>"
  }
}
```

## 6. Hasil Pengujian

Pengujian dilakukan menggunakan PowerShell melalui terminal VS Code dengan mengirimkan HTTP request ke server lokal.

| No. | Skenario Pengujian | Status HTTP | Hasil |
|---|---|---|---|
| 1 | Register dengan data valid | 201 Created | Berhasil |
| 2 | Login dengan data valid | 200 OK | Berhasil |
| 3 | Mengakses endpoint tanpa token | 401 Unauthorized | Ditolak |
| 4 | Mengakses endpoint dengan token valid | 200 OK | Berhasil |
| 5 | Mengakses endpoint menggunakan token rusak | 401 Unauthorized | Ditolak |
| 6 | Mahasiswa mengakses endpoint khusus dosen | 403 Forbidden | Ditolak |
| 7 | Dosen mengakses endpoint khusus dosen | 200 OK | Berhasil |
| 8 | Staf mengakses endpoint khusus staf | 200 OK | Berhasil |
| 9 | Staf mengakses endpoint khusus dosen | 403 Forbidden | Ditolak |

### Kesimpulan Pengujian

Berdasarkan pengujian yang telah dilakukan, implementasi JWT Authentication dan Role Authorization berjalan sesuai dengan fungsinya.

Sistem berhasil menghasilkan access token ketika pengguna melakukan login, memverifikasi token pada setiap request, serta membatasi akses berdasarkan role pengguna.

Pengujian juga menunjukkan bahwa token yang tidak valid akan ditolak dan pengguna tidak dapat mengakses endpoint yang bukan menjadi hak aksesnya.

## 7. Penjelasan Klaim exp pada JWT

Klaim `exp` (*Expiration Time*) merupakan informasi waktu kedaluwarsa pada JWT.

Klaim ini harus diverifikasi pada setiap request agar sistem dapat memastikan bahwa token masih berlaku dan belum melewati batas waktu penggunaannya.

Jika token sudah kedaluwarsa, sistem harus menolak request sehingga token tersebut tidak dapat digunakan kembali untuk mengakses resource yang dilindungi.

Verifikasi masa berlaku token juga membantu mengurangi risiko penyalahgunaan token yang sudah tidak berlaku.

## 8. Perbandingan Access Token 15 Menit dan 24 Jam

| Aspek | Token 15 Menit | Token 24 Jam |
|---|---|---|
| Masa berlaku | 15 menit | 24 jam |
| Risiko penyalahgunaan | Lebih rendah | Lebih tinggi |
| Dampak ketika bocor | Hanya dapat digunakan dalam waktu singkat | Dapat digunakan lebih lama |
| Keamanan | Lebih aman | Relatif lebih berisiko |
| Kenyamanan | Pengguna mungkin perlu login atau refresh token lebih sering | Lebih praktis bagi pengguna |

**Kesimpulan:**

Access token dengan masa berlaku 15 menit lebih aman karena membatasi waktu penggunaan token apabila terjadi kebocoran. Sementara itu, token dengan masa berlaku 24 jam memberikan kenyamanan lebih, tetapi meningkatkan risiko penyalahgunaan jika token jatuh ke tangan pihak yang tidak berwenang.

## 9. Cara Menjalankan Project

1. Buka folder project.
2. Install dependency:

   ```bash
   npm install
   ```

3. Siapkan file `.env` berdasarkan `.env.example` dengan konfigurasi:

   ```env
   DATABASE_URL="file:./prisma/dev.db"
   PORT=3012
   JWT_SECRET="isi_dengan_secret_random_minimal_32_byte"
   JWT_EXPIRES_IN="15m"
   ```

4. Jalankan migrasi database:

   ```bash
   npx prisma migrate dev
   ```

5. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

6. Jalankan server:

   ```bash
   npm run dev
   ```

7. Akses aplikasi melalui:

   `http://localhost:3012`

## 10. Struktur Project

```text
Pertemuan-10/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   ├── menu.controller.ts
│   │   └── protected.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── role.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── menu.routes.ts
│   │   └── protected.routes.ts
│   └── service/
│       ├── auth.service.ts
│       └── token.service.ts
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── server.ts
├── prisma.config.ts
├── package.json
├── package-lock.json
└── README.md
```

## 11. Kesimpulan

Pada Pertemuan 10, pengembangan e-Warungku berhasil menambahkan fitur JWT Authentication dan Role Authorization.

Implementasi dilakukan dengan menggunakan access token JWT, authentication middleware, dan role authorization middleware untuk mengamankan endpoint API.

Sistem berhasil menerapkan tiga role pengguna, yaitu `mahasiswa`, `dosen`, dan `staf`, dengan hak akses yang berbeda.

Berdasarkan hasil pengujian, seluruh skenario autentikasi dan otorisasi berjalan sesuai dengan respons yang diharapkan. Dengan demikian, pengembangan Pertemuan 10 berhasil menerapkan mekanisme autentikasi berbasis token dan pembatasan akses berdasarkan role pengguna.