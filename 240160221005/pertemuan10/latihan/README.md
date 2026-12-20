 # Prak Backend Pertemuan 10 — JWT & Authorization

Proyek ini mendemonstrasikan implementasi autentikasi JWT dan otorisasi berbasis role menggunakan Express.js, Prisma, dan SQLite. Merupakan bagian dari latihan individu Pertemuan 10 dengan penambahan role ketiga (`staf`) dan endpoint khusus.

## Fitur
- Registrasi & Login dengan hashing password (`scrypt`).
- Middleware Autentikasi (verifikasi Bearer Token).
- Middleware Otorisasi (pemeriksaan role).
- Endpoint terlindungi:
  - `GET /protected/me` — Semua user terautentikasi.
  - `GET /protected/pengguna` — Hanya role `dosen`.
  - `GET /protected/staf` — Hanya role `staf` **(Latihan Individu)**.
- Validasi input & error handler terpusat.

## Prasyarat
- Node.js `>= 22.12.0`
- npm
- curl (bawaan Windows 10 1803+ / 11)
- CMD / Terminal

## Struktur Proyek
```
prak-backend-pertemuan-10/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   └── protected.controller.ts
│   ├── middleware/
│   │   └── auth.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── protected.routes.ts
│   └── service/
│       ├── auth.service.ts
│       └── token.service.ts
├── .env
├── .gitignore
├── app.ts
├── client.ts
├── server.ts
├── prisma.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Instalasi & Menjalankan

### 1. Install dependencies
```cmd
npm install
```

### 2. Buat file `.env`
```cmd
cp .env.example .env
```


### 3. Migrasi database
```cmd
npm run prisma:migrate
```

### 4. Generate Prisma Client
```cmd
npm run prisma:generate
```

### 5. Jalankan server
```cmd
npm run dev
```

hasilnya:
```bash
npm notice run prak-backend-pertemuan-10@1.0.0 dev
npm notice run node --watch --experimental-strip-types server.ts
JWT & Authorization API berjalan di http://localhost:3010
```

#### 6. saat mencoba menguji error dan jalankan perintah ini
```cmd
 npm rebuild better-sqlite3
 npm install-scripts approve @prisma/engines prisma
 npm install (lakukan kembali npm insatll)
```

## Cara Pengujian di CMD

# 1) Health Check
```bash
curl http://localhost:3010/health
```
response:
```json
StatusCode        : 200
StatusDescription : OK
Content           : {"success":true,"data":{"status":"up"}}
RawContent        : HTTP/1.1 200 OK
                    Connection: keep-alive
                    Keep-Alive: timeout=5
                    Content-Length: 39
                    Content-Type: application/json; charset=utf-8
                    Date: Sat, 05 Dec 2026 13:01:56 GMT
                    ETag: W/"27-dE3pEt0jfQVEnGSsNyLO...
```

# 2) Pengujian Registrasi & Login Dasar
Registrasi Akun Mahasiswa Baru
```bash
curl.exe --% -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Cinta Rahmia Yulianti\",\"email\":\"cintarahmia@example.com\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Content-Length: 188
ETag: W/"bc-cSwWMaDt+Vo1Y5OZ6TIaFxQZC0Q"
Date: Sat, 05 Dec 2026 13:24:45 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"Akun berhasil dibuat","data":{"id":1,"nama":"Cinta Rahmia Yulianti","email":"cintarahmia@example.com","role":"mahasiswa","createdAt":"2026-12-05T13:24:45.284Z"}}
```

Login Akun Mahasiswa
```bash
curl.exe --% -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" -d "{\"email\":\"cintarahmia@example.com\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 357
ETag: W/"165-WrQMqYAlB8VtJcsBf/tSt8TmXJE"
Date: Sat, 05 Dec 2026 13:26:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 1,
    "nama": "Cinta Rahmia Yulianti",
    "email": "cintarahmia@example.com",
    "role": "mahasiswa",
    "createdAt": "2026-12-05T13:24:45.284Z",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsInJvbGUiOiJtYWhhc2lzd2EiLCJpYXQiOjE3OTY0NzcyMTYsImV4cCI6MTc5NjQ3ODExNn0.iQjdUkAx3gr4V3yUwixn_krKH12CdarsNEca0xmJhZ0"
  }
}
```

Registrasi Akun (Staf Satu)
```bash
curl.exe --% -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Staf Satu\",\"email\":\"staf@example.com\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Content-Length: 169
ETag: W/"a9-bmW8Ad8PhKHB1Kt4IDCeaJ2ebj0"
Date: Sat, 05 Dec 2026 13:33:45 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Akun berhasil dibuat",
  "data": {
    "id": 2,
    "nama": "Staf Satu",
    "email": "staf@example.com",
    "role": "mahasiswa",
    "createdAt": "2026-12-05T13:33:45.681Z"
  }
}
```

Login Akun (Staf Satu)
```bash
curl.exe --% -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" -d "{\"email\":\"staf@example.com\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 338
ETag: W/"152-qJmpF4XVJuwUOBH2i7z3D2gP4yw"
Date: Sat, 05 Dec 2026 13:35:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "id": 2,
    "nama": "Staf Satu",
    "email": "staf@example.com",
    "role": "mahasiswa",
    "createdAt": "2026-12-05T13:33:45.681Z",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjIsInJvbGUiOiJtYWhhc2lzd2EiLCJpYXQiOjE3OTY0Nzc3MTQsImV4cCI6MTc5NjQ3ODYxNH0.1C7IfYw4r1rfbfat17VZajr5DjwQJhlJIvgln1ydRaU"
  }
}
```

# 3) Pengujian Endpoint Terproteksi (Autentikasi & Otorisasi)
```bash
curl.exe -X GET http://localhost:3010/protected/me -H "Authorization: Bearer TOKEN_MAHASISWA_DISINI"
```
response:
```json
{"success":false,"message":"Token tidak valid atau kedaluwarsa"}
```

Akses Endpoint Staf dengan Token Staf (Sesuai Role)
```bash
curl.exe -X GET http://localhost:3010/protected/staf -H "Authorization: Bearer TOKEN_STAF_DISINI"
```
response:
```json
{"success":false,"message":"Token tidak valid atau kedaluwarsa"}
```

Akses Endpoint Staf dengan Token Mahasiswa (Role Tidak Sesuai)
```bash
curl.exe -X GET http://localhost:3010/protected/staf -H "Authorization: Bearer TOKEN_MAHASISWA_DISINI"
```
response:
```json
{"success":false,"message":"Token tidak valid atau kedaluwarsa"}
```

Akses Endpoint Terproteksi Tanpa Token
```bash
curl.exe -i -X GET http://localhost:3010/protected/me
```
response:
```json
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-vMzLrvxcR4QGRd6FEP6KpvR2LpI"
Date: Sat, 05 Dec 2026 13:40:03 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token tidak ditemukan"}
```

Akses Endpoint Terproteksi dengan Token Rusak/Palsu
```bash
curl.exe -i -X GET http://localhost:3010/protected/me -H "Authorization: Bearer ini.token.palsu.banget"
```
response:
```json
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8
Content-Length: 64
ETag: W/"40-NPICGC92i/XMhxdFJ06hvtweeqI"
Date: Sat, 05 Dec 2026 13:40:41 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token tidak valid atau kedaluwarsa"}
```

# 4)  Pengujian Validasi & Error Handling
Login dengan Email Tidak Terdaftar atau Password Salah
```bash
curl.exe -i -X POST http://localhost:3010/auth/login -H "Content-Type: application/json" -d "{\"email\":\"budi@example.com\",\"password\":\"salah\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-y7QsaybRYSMF/48BD+a6f+zs5VU"
Date: Sat, 05 Dec 2026 13:41:19 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

Registrasi dengan Email yang Sudah Terdaftar (Duplikasi)
```bash
curl.exe --% -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Cinta Rahmia\",\"email\":\"cintarahmia@example.com\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-HDcJazkzDiK/IFh2HYoCfAlc6Z0"
Date: Sat, 05 Dec 2026 13:43:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Email sudah terdaftar"}
```

Registrasi dengan Password Terlalu Pendek (Validasi Input)
```bash
curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Test\",\"email\":\"test@example.com\",\"password\":\"123\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-y7QsaybRYSMF/48BD+a6f+zs5VU"
Date: Sat, 05 Dec 2026 13:44:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

```

Percobaan Eskalasi Hak Akses (Mass Assignment)
```bash
curl.exe -i -X POST http://localhost:3010/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Hacker\",\"email\":\"hacker@example.com\",\"password\":\"password123\",\"role\":\"dosen\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8
Content-Length: 111
ETag: W/"6f-PsjgvLz9JvwL+X/5EkCs9UVDhz4"
Date: Sat, 05 Dec 2026 13:45:57 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Validasi gagal","errors":["role tidak dapat ditentukan melalui registrasi publik"]}
```


## Ringkasan Skenario Pengujian

| No | Skenario | Endpoint | Header | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Health check | `GET /health` | — | 200 |
| 2 | Register mahasiswa | `POST /auth/register` | — | 201 |
| 3 | Login mahasiswa | `POST /auth/login` | — | 200 |
| 4 | `/me` sebagai mahasiswa | `GET /protected/me` | Bearer mahasiswa | 200 |
| 5 | `/staf` sebagai staf | `GET /protected/staf` | Bearer staf | 200 |
| 6 | `/staf` sebagai mahasiswa | `GET /protected/staf` | Bearer mahasiswa | **403** |
| 7 | Tanpa token | `GET /protected/me` | — | **401** |
| 8 | Token rusak | `GET /protected/me` | Bearer rusak | **401** |
| 9 | Password salah | `POST /auth/login` | — | **401** |
| 10 | Email duplikat | `POST /auth/register` | — | **409** |
| 11 | Password < 8 karakter | `POST /auth/register` | — | **400** |
| 12 | Set role saat register | `POST /auth/register` | — | **400** |
| 13 | Token kedaluwarsa | `GET /protected/me` | Bearer expired | **401** |

## Jawaban 

### 3. Mengapa klaim `exp` harus diverifikasi pada setiap request?
Klaim exp (expiration time) adalah "tanggal kedaluwarsa" dari token JWT. Verifikasi exp sangat penting karena JWT bersifat stateless. Server tidak menyimpan daftar token aktif di database. Jika exp tidak diverifikasi, token yang dicuri atau bocor akan berlaku selamanya (infinite lifespan). Siapa pun yang memiliki string token tersebut bisa mengakses sistem kapan saja, bahkan bertahun-tahun kemudian, meskipun pengguna aslinya sudah lama logout atau berganti password

### 4. Bandingkan dampak token 15 menit vs 24 jam saat bocor.
Jika seorang attacker berhasil mencuri Access Token (misalnya melalui serangan XSS atau sniffing jaringan), durasi token tersebut menentukan seberapa besar kerusakan yang bisa dilakukan:

1. Token Berumur 15 Menit:

Dampak Rendah: Attacker hanya memiliki jendela waktu 15 menit untuk mengeksploitasi sistem. Setelah itu, token otomatis mati dan ditolak oleh server.

Mitigasi Cepat: Pengguna sah hanya perlu melakukan refresh token atau login ulang, dan sesi milik penyerang otomatis terputus. Ini adalah praktik standar industri saat ini (didampingi oleh Refresh Token berumur panjang).

2. Token Berumur 24 Jam:

Dampak Sangat Tinggi: Attacker memiliki waktu 1 hari penuh (24 jam) untuk mencuri data, mengubah konfigurasi, atau merusak sistem secara leluasa.

Deteksi Lambat: Meskipun pengguna menyadari akunnya dibajak dan mengganti password, attacker tetap bisa masuk menggunakan token lama yang belum kedaluwarsa hingga waktu 24 jam tersebut habis. Server tidak akan menyadari bahwa token itu dicuri karena tidak ada pengecekan ke database (stateless).