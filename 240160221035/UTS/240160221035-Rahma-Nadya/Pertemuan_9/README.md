# Mini Project Backend — Authentication

**Nama:** Rahma Nadya  
**NIM:** 240160221035  
**Mata Kuliah:** Praktikum Backend

## Deskripsi

Proyek ini merupakan REST API untuk registrasi dan login pengguna pada mini project Pertemuan 9. Password diproses menggunakan password hashing sebelum disimpan ke database, dilengkapi validasi tipe dan format input, unique constraint, serta response yang tidak menyertakan password maupun hash password. API dibuat menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite.

## Teknologi

- Node.js
- Express.js 5
- TypeScript
- Prisma ORM 7
- SQLite

## Struktur Folder

```text
Pertemuan_9/
├── prisma/
│   ├── migrations/
│   ├── generated/
│   └── schema.prisma
├── screenshots/
│   ├── 01-register-sukses-201.png
│   ├── 02-register-nim-duplikat-409.png
│   ├── 03-register-nim-invalid-400.png
│   ├── 04-login-sukses-200.png
│   ├── 05-login-password-salah-401.png
│   ├── 06-login-email-tidak-terdaftar-401.png
│   ├── 07-login-tipe-field-keliru-400.png
│   ├── 08-register-email-duplikat-409.png
│   ├── 09-register-email-tidak-valid-400.png
│   ├── 10-register-password-kurang-dari-8-400.png
│   ├── 11-register-body-kosong-400.png
│   ├── 12-register-body-array-400.png
│   └── 13-register-tipe-field-salah-400.png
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

Jalankan perintah berikut dari direktori `Pertemuan_9`.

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
   npm run dev
   ```

Server berjalan pada:

`http://localhost:3010`

## Endpoint Authentication

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/register` | Mendaftarkan pengguna baru dengan validasi, hashing, dan cek keunikan |
| POST | `/auth/login` | Memverifikasi email dan password pengguna |

## Contoh Request

### Register

`POST /auth/register`

```json
{
  "nim": "240160221035",
  "nama": "Rahma Nadya",
  "email": "rahma@unsap.ac.id",
  "password": "Password123!"
}
```

Register yang berhasil menghasilkan status `201 Created` dan mengembalikan profil pengguna yang aman. Password dan hash password tidak dikirim dalam response.

### Login

`POST /auth/login`

```json
{
  "email": "rahma@unsap.ac.id",
  "password": "Password123!"
}
```

Login dengan kredensial yang benar menghasilkan status `200 OK`. Jika email tidak ditemukan atau password salah, API mengembalikan status `401 Unauthorized` dengan pesan umum yang sama.

## Password Hashing

Password tidak disimpan dalam bentuk teks biasa. Password di-hash sebelum disimpan ke database menggunakan salt acak dan diverifikasi saat login terhadap hash yang tersimpan. Response API hanya mengembalikan data pengguna yang aman, bukan password atau hash password.

## Validasi dan Penanganan Error

| Kondisi | Status | Keterangan |
|---|---|---|
| Register berhasil | `201 Created` | Akun baru berhasil dibuat |
| Login berhasil | `200 OK` | Kredensial valid |
| Input tidak valid, tipe salah, atau body kosong/array | `400 Bad Request` | Request tidak memenuhi validasi |
| Email atau password salah / email belum terdaftar | `401 Unauthorized` | Kredensial tidak valid |
| Email atau NIM sudah digunakan | `409 Conflict` | Pelanggaran unique constraint |
| Error tak terduga | `500 Internal Server Error` | Server gagal memproses request |

Pesan login gagal dibuat umum agar response tidak membocorkan apakah email terdaftar atau tidak.

## Arsitektur

Proyek menggunakan arsitektur berlapis:

- **Routes:** Memetakan endpoint authentication.
- **Controller:** Memvalidasi bentuk body, tipe, format input, dan menentukan status serta response.
- **Service:** Mengelola password hashing, verifikasi password, dan operasi database.
- **Prisma:** Menghubungkan aplikasi dengan database SQLite.

Alur request:

```text
Request
   ↓
auth.routes.ts
   ↓
auth.controller.ts
   ↓
auth.service.ts
   ↓
Prisma
   ↓
SQLite
```

## Pengujian & Hasil Pengujian Endpoint (`curl.exe`)

Pengujian dilakukan menggunakan `curl.exe` di PowerShell pada server `http://localhost:3010` dengan menulis payload JSON ke `payload.json` terlebih dahulu.

| No. | Skenario | Hasil | Bukti Screenshot |
|---:|---|---|---|
| 1 | Register sukses | `201 Created` | `screenshots/01-register-sukses-201.png` |
| 2 | Register NIM duplikat | `409 Conflict` | `screenshots/02-register-nim-duplikat-409.png` |
| 3 | Register format NIM tidak valid | `400 Bad Request` | `screenshots/03-register-nim-invalid-400.png` |
| 4 | Login sukses | `200 OK` | `screenshots/04-login-sukses-200.png` |
| 5 | Login password salah | `401 Unauthorized` | `screenshots/05-login-password-salah-401.png` |
| 6 | Login email tidak terdaftar | `401 Unauthorized` | `screenshots/06-login-email-tidak-terdaftar-401.png` |
| 7 | Login tipe field keliru | `400 Bad Request` | `screenshots/07-login-tipe-field-keliru-400.png` |
| 8 | Register email duplikat | `409 Conflict` | `screenshots/08-register-email-duplikat-409.png` |
| 9 | Register format email tidak valid | `400 Bad Request` | `screenshots/09-register-email-tidak-valid-400.png` |
| 10 | Register password kurang dari 8 karakter | `400 Bad Request` | `screenshots/10-register-password-kurang-dari-8-400.png` |
| 11 | Register body kosong `{}` | `400 Bad Request` | `screenshots/11-register-body-kosong-400.png` |
| 12 | Register body array `[]` | `400 Bad Request` | `screenshots/12-register-body-array-400.png` |
| 13 | Register tipe field salah | `400 Bad Request` | `screenshots/13-register-tipe-field-salah-400.png` |

### Perintah `curl.exe` di PowerShell

1. **Register sukses (`201 Created`)**
   ```powershell
   '{"nama":"Rahma Nadya","email":"rahma@unsap.ac.id","nim":"240160221035","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

2. **Register NIM duplikat (`409 Conflict`)**
   ```powershell
   '{"nama":"User Dua","email":"user2@unsap.ac.id","nim":"240160221035","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

3. **Register format NIM tidak valid (`400 Bad Request`)**
   ```powershell
   '{"nama":"User Tiga","email":"user3@unsap.ac.id","nim":"abc-123","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

4. **Login sukses (`200 OK`)**
   ```powershell
   '{"email":"rahma@unsap.ac.id","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

5. **Login password salah (`401 Unauthorized`)**
   ```powershell
   '{"email":"rahma@unsap.ac.id","password":"SalahPassword!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

6. **Login email tidak terdaftar (`401 Unauthorized`)**
   ```powershell
   '{"email":"tidakada@unsap.ac.id","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

7. **Login tipe field keliru (`400 Bad Request`)**
   ```powershell
   '{"email":12345,"password":true}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

8. **Register email duplikat (`409 Conflict`)**
   ```powershell
   '{"nama":"User Email Kembar","email":"rahma@unsap.ac.id","nim":"240160221099","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

9. **Register format email tidak valid (`400 Bad Request`)**
   ```powershell
   '{"nama":"User Email Salah","email":"bukan-email","nim":"240160221088","password":"Password123!"}' | Set-Content -Path payload.json -NoNewline
   curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
   ```

10. **Register password kurang dari 8 karakter (`400 Bad Request`)**
    ```powershell
    '{"nama":"User Pass Pendek","email":"passpendek@unsap.ac.id","nim":"240160221077","password":"123"}' | Set-Content -Path payload.json -NoNewline
    curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
    ```

11. **Register body kosong `{}` (`400 Bad Request`)**
    ```powershell
    '{}' | Set-Content -Path payload.json -NoNewline
    curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
    ```

12. **Register body array `[]` (`400 Bad Request`)**
    ```powershell
    '[]' | Set-Content -Path payload.json -NoNewline
    curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
    ```

13. **Register tipe field salah (`400 Bad Request`)**
    ```powershell
    '{"nama":12345,"email":"tipesalah@unsap.ac.id","nim":"240160221066","password":true}' | Set-Content -Path payload.json -NoNewline
    curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" --data-binary "@payload.json"
    ```

Setelah pengujian selesai, hapus `payload.json` dengan `Remove-Item payload.json`.

## Bukti Pengujian

Screenshot hasil pengujian disimpan pada folder `screenshots/` dengan nama file berikut:

```text
01-register-sukses-201.png
02-register-nim-duplikat-409.png
03-register-nim-invalid-400.png
04-login-sukses-200.png
05-login-password-salah-401.png
06-login-email-tidak-terdaftar-401.png
07-login-tipe-field-keliru-400.png
08-register-email-duplikat-409.png
09-register-email-tidak-valid-400.png
10-register-password-kurang-dari-8-400.png
11-register-body-kosong-400.png
12-register-body-array-400.png
13-register-tipe-field-salah-400.png
```

## Latihan Individu

*(Sesuaikan bagian ini dengan butir soal Latihan Individu Pertemuan 9 jika diperlukan.)*

- **Penerapan Hashing & Verifikasi:** Password di-hash saat pendaftaran dan dicocokkan saat login tanpa mengekspos password asli maupun hash pada response.
- **Validasi & Keunikan Data:** Input diperiksa tipe dan formatnya (`400 Bad Request`), serta dijaga keunikan email dan NIM (`409 Conflict`).

## Kuis Formatif

### Perbedaan authentication dan authorization
*Authentication* itu urusan mastiin siapa yang lagi masuk—biasanya ngecek identitas lewat email sama password pas *login*. Kalau *authorization* itu ngatur apa aja yang boleh dilakukan setelah orang itu berhasil masuk, misalnya ngebedain hak akses antara akun biasa dan *admin*, atau nentuin data mana yang boleh dibuka.

### Fungsi salt pada password hashing
*Salt* itu potongan karakter acak yang beda-beda tiap akun sebelum password di-*hash*. Jadi walau ada dua orang pakai password yang persis sama, hasil *hash*-nya di database nggak bakal kembar. Ini bikin serangan pakai *rainbow table* atau nebak *hash* massal jadi jauh lebih susah.

### Kenapa password nggak boleh disimpan sebagai plaintext
Kalau password disimpan apa adanya dalam bentuk teks biasa, begitu database bocor atau kena *dump*, semua password langsung kebaca jelas. Lebih gawat lagi kalau user pakai password yang sama di banyak akun, karena satu kebocoran bisa nyeret akun lainnya ikut kena.

### Kenapa gagal login sebaiknya pakai pesan umum
Pesan kayak *"Email atau password salah"* nggak ngasih tahu mana yang keliru—email-nya nggak ada atau password-nya yang salah. Dengan begitu, orang iseng nggak gampang mastiin email mana aja yang beneran terdaftar di sistem sebelum nyoba nebak password lebih jauh.

### Satu perbedaan session dan token
Kalau *session*, data sesi disimpan di sisi server dan *client* cukup bawa ID sesinya aja, sedangkan kalau *token* (kayak JWT), informasi autentikasinya dibawa langsung di dalam *token* yang dikirim *client* tanpa perlu simpan status sesi yang sama di server.

## Keamanan dan Batasan

- Password asli tidak disimpan dalam database.
- Password dan hash password tidak dikirim dalam response.
- Login gagal menggunakan pesan umum.
- Database menerapkan unique constraint untuk email dan NIM.

Implementasi ini berfokus pada register dan login. Pembahasan lebih lanjut mengenai token/otorisasi lanjutan ada pada pertemuan berikutnya.