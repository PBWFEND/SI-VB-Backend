# E-Warung Gayemaee — CRUD REST API dan Authentication

## Deskripsi

E-Warung Gayemaee merupakan aplikasi REST API untuk mengelola data produk serta menyediakan fitur autentikasi pengguna melalui Register dan Login.

Aplikasi ini dibangun menggunakan Node.js, Express 5, TypeScript, Prisma ORM, dan database SQLite.

Pada pertemuan ini, aplikasi dikembangkan dengan menambahkan sistem Authentication yang menerapkan password hashing menggunakan algoritma `scrypt` dari modul `node:crypto`. Setiap pengguna memiliki salt unik untuk melindungi password yang disimpan di database.

Proyek menerapkan pemisahan tanggung jawab ke dalam tiga lapisan, yaitu Routes, Controller, dan Service.

## Teknologi

- Node.js
- Express 5
- TypeScript
- Prisma ORM 7
- SQLite
- Node.js Crypto (`scrypt`, `randomBytes`, dan `timingSafeEqual`)

## Struktur Folder

```text
240160221009-disti-setiawati/
├── prisma/
│   ├── generated/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── routes/
│   │   ├── produk.routes.ts
│   │   └── auth.routes.ts
│   ├── controller/
│   │   ├── produk.controller.ts
│   │   └── auth.controller.ts
│   └── service/
│       ├── produk.service.ts
│       └── auth.service.ts
├── .env.example
├── .gitignore
├── app.ts
├── client.ts
├── prisma.config.ts
├── server.ts
├── package.json
├── package-lock.json
└── README.md
```

## Arsitektur Aplikasi

Aplikasi menggunakan pola pemisahan tanggung jawab sebagai berikut:

1. **Routes**: Mengatur endpoint dan menghubungkan request HTTP dengan controller.
2. **Controller**: Menangani request dan response, melakukan validasi input, serta menentukan status code.
3. **Service**: Menangani proses bisnis, pengolahan data, password hashing, verifikasi password, dan komunikasi dengan database menggunakan Prisma.
4. **App**: Mengatur middleware, route utama, middleware 404, dan global error handler.
5. **Server**: Menjalankan aplikasi dan mengatur penghentian server serta koneksi database.

Alur Authentication:

```text
Client
  |
  v
Auth Routes
  |
  v
Auth Controller
  |
  v
Auth Service
  |
  v
Prisma ORM
  |
  v
SQLite Database
```

## Cara Menjalankan Aplikasi

### 1. Instalasi Dependency

```bash
npm install
```

### 2. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`, kemudian pastikan konfigurasi berikut tersedia:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3008
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Menjalankan Migrasi Database

```bash
npx prisma migrate deploy
```

Perintah tersebut digunakan untuk menerapkan migration yang sudah tersedia pada proyek.

### 5. Menjalankan Server

```bash
npm run dev
```

Server berjalan pada:

`http://localhost:3008`

## Daftar Endpoint API

### Endpoint Produk

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Memeriksa status API |
| GET | `/produk` | Mengambil seluruh produk |
| GET | `/produk/:id` | Mengambil detail produk |
| POST | `/produk` | Menambahkan produk |
| PATCH | `/produk/:id` | Memperbarui produk |
| DELETE | `/produk/:id` | Menghapus produk |

### Endpoint Authentication

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan pengguna baru |
| POST | `/auth/login` | Memverifikasi email dan password pengguna |

## Implementasi Authentication

### 1. Register

Endpoint:

`POST /auth/register`

Register digunakan untuk mendaftarkan pengguna baru dengan data nama, NIM, email, dan password.

Contoh request:

```json
{
  "nama": "Disti Setiawati",
  "nim": "240160221009",
  "email": "disti.test@example.com",
  "password": "password123"
}
```

Ketentuan validasi:
- Nama wajib diisi dan tidak boleh kosong.
- NIM harus terdiri dari 12 digit.
- NIM harus unik.
- Email harus memiliki format yang valid.
- Email harus unik.
- Password minimal 8 karakter.

Jika registrasi berhasil, API mengembalikan status `201 Created` beserta profil publik pengguna.

Password dan passwordHash tidak disertakan dalam response.

### 2. Password Hashing

Password tidak disimpan dalam bentuk teks biasa.

Proses hashing menggunakan algoritma `scrypt` dari modul `node:crypto`.

Tahapan proses:
1. Sistem membuat salt acak menggunakan `randomBytes(16)`.
2. Password diproses menggunakan `scrypt`.
3. Hasil hashing disimpan dalam database dengan format:

```text
scrypt$<salt-hex>$<derived-key-hex>
```

Setiap pengguna memiliki salt yang berbeda sehingga hasil hash tidak sama meskipun menggunakan password yang sama.

### 3. Login

Endpoint:

`POST /auth/login`

Login digunakan untuk memverifikasi email dan password pengguna yang sudah terdaftar.

Contoh request:

```json
{
  "email": "disti.test@example.com",
  "password": "password123"
}
```

Tahapan proses:
1. Sistem mencari pengguna berdasarkan email.
2. Sistem mengambil passwordHash dari database.
3. Password yang dimasukkan diproses kembali menggunakan salt yang tersimpan.
4. Hasilnya dibandingkan menggunakan `timingSafeEqual`.
5. Jika sesuai, sistem mengembalikan profil publik pengguna.

Jika email tidak ditemukan atau password salah, sistem mengembalikan respons yang sama:

```json
{
  "message": "Email atau password salah"
}
```

Dengan demikian, sistem tidak membedakan pesan kesalahan untuk email yang tidak terdaftar dan password yang salah.

**Catatan:** Implementasi pada pertemuan ini berfokus pada Authentication dasar. JWT, session, dan Authorization belum diterapkan karena menjadi materi pengembangan berikutnya.

## Validasi dan Status Code

| Status Code | Keterangan |
|---|---|
| 200 | Login berhasil atau request berhasil |
| 201 | Registrasi berhasil |
| 204 | Data berhasil dihapus tanpa response body |
| 400 | Input tidak valid |
| 401 | Email atau password salah |
| 404 | Endpoint atau data tidak ditemukan |
| 409 | Email atau NIM sudah terdaftar |
| 500 | Terjadi kesalahan pada server |

## Hasil Pengujian Authentication

Pengujian dilakukan menggunakan PowerShell dengan mengirimkan request HTTP ke server lokal.

| No. | Skenario Pengujian | Hasil yang Diharapkan | Hasil |
|---|---|---|---|
| 1 | Register dengan data valid | 201 Created | Berhasil |
| 2 | Login dengan email dan password benar | 200 OK | Berhasil |
| 3 | Login dengan password salah | 401 Unauthorized | Berhasil |
| 4 | Login dengan email tidak terdaftar | 401 Unauthorized | Berhasil |
| 5 | Register menggunakan email duplikat | 409 Conflict | Berhasil |
| 6 | Register menggunakan NIM duplikat | 409 Conflict | Berhasil |
| 7 | Register dengan NIM bukan 12 digit | 400 Bad Request | Berhasil |
| 8 | Register dengan password kurang dari 8 karakter | 400 Bad Request | Berhasil |
| 9 | Register dengan format email tidak valid | 400 Bad Request | Berhasil |

Seluruh skenario pengujian Authentication tersebut telah dijalankan dan menghasilkan status HTTP sesuai ketentuan.

## Database

Database yang digunakan adalah SQLite dengan Prisma ORM.

Terdapat dua model utama:

### 1. Model Produk

- `id`: Integer, primary key, auto increment.
- `nama`: String.
- `harga`: Integer.
- `kategori`: String.
- `tersedia`: Boolean, nilai default `true`.

### 2. Model Pengguna

- `id`: Integer, primary key, auto increment.
- `nama`: String.
- `nim`: String, unique.
- `email`: String, unique.
- `passwordHash`: String.
- `createdAt`: DateTime, nilai default waktu pembuatan data.

Password disimpan dalam bentuk hash menggunakan `scrypt`, bukan dalam bentuk teks biasa.

## Validasi Data Produk

Aplikasi juga menerapkan validasi terhadap data produk:

- `nama` harus berupa teks dan tidak boleh kosong.
- `harga` harus berupa bilangan bulat dengan nilai minimal 0.
- `kategori` harus berupa teks dan tidak boleh kosong.
- `tersedia` harus berupa boolean jika dikirimkan.

## Penggunaan AI

Dalam proses pengerjaan tugas ini, AI digunakan sebagai alat bantu untuk memahami konsep Authentication, membantu pemeriksaan kode, mengidentifikasi kesalahan konfigurasi dependency, serta menyusun perintah pengujian API.

Implementasi, penyesuaian kode, dan pengujian dilakukan serta diperiksa kembali oleh mahasiswa.

---

**Mata Kuliah:** Pemrograman Berbasis Web Backend
**Pertemuan:** 09 — Authentication
**NIM:** 240160221009
**Nama:** Disti Setiawati
