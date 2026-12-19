# Mini Project — REST API Laboratorium (Auth, RBAC & Security)

Backend REST API dengan pola route → validator → controller → service → Prisma.
Domain: Laboratorium, Auth (JWT), Role-Based Access Control (RBAC), dan Lapisan Keamanan (Security Layer).
Database: SQLite · Runtime: TypeScript/Node.js.


## 🛡️ Fitur Keamanan (Security Layer)

Project ini telah dilengkapi dengan berbagai lapisan keamanan standar industri:

1. **Helmet**: Menyembunyikan header sensitif (seperti `X-Powered-By`) dan menerapkan kebijakan keamanan HTTP.
2. **CORS Selektif**: Hanya menerima *request* dari origin yang diizinkan (misal: `localhost:3000` atau `localhost:5173`).
3. **Rate Limiting (`express-rate-limit`)**:
   - **Global Limit**: Maksimal 100 request / 15 menit per IP.
   - **Auth Limit**: Maksimal 5 request / 15 menit untuk endpoint `/auth/login` & `/auth/register` (mencegah *brute force*).
4. **Batas Ukuran Body**: `express.json({ limit: '10kb' })` untuk mencegah serangan *payload* besar (DoS).
5. **Parameterized Queries**: Prisma ORM secara *default* menggunakan *parameterized query* untuk memitigasi SQL Injection.
6. **Sanitasi Error**: `errorHandler` global tidak membocorkan *stack trace* atau detail query database ke client. Client hanya menerima pesan generik.
7. **Input Validation Konsisten**: Validasi tipe (`typeof`), format email, dan panjang string sebelum masuk ke controller.
8. **Proteksi Data Sensitif**: Response API tidak pernah memuat field `password` atau hash-nya.

---

## 📋 Perbaikan Status Code (Revisi UTS)

Sesuai catatan evaluasi sebelumnya ("200/204 terbatas"), berikut adalah standarisasi status code yang diterapkan mutlak pada project ini:

| Method | Endpoint | Status Code | Keterangan |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/laboratorium` | **`200 OK`** | Mengembalikan list data + JSON body. |
| **GET** | `/api/laboratorium/:id` | **`200 OK`** | Mengembalikan detail data + JSON body. |
| **POST** | `/api/laboratorium` | **`201 Created`** | Data berhasil dibuat + JSON body. |
| **PUT / PATCH** | `/api/laboratorium/:id` | **`200 OK`** | Data berhasil diperbarui + JSON body. |
| **DELETE** | `/api/laboratorium/:id` | **`204 No Content`** | Data dihapus. **Response body kosong (tanpa JSON)**. |

---

## 🚀 Cara Menjalankan Project

### 1. Prasyarat
- Node.js v18 atau lebih baru
- npm v9 atau lebih baru

### 2. Instalasi
```bash
# 1. Install dependency
npm install

# 2. Salin environment
cp .env.example .env

# 3. Migrasi database & generate Prisma Client
npx prisma migrate dev --name init
npx prisma generate

# 4. Seed data awal (Laboratorium & User Dummy)
npx prisma db seed

# 5. Jalankan server
npm start
# → API berjalan di http://localhost:3008
```

## 🔑 Akun Dummy (Hasil Seed)

Gunakan akun ini untuk pengujian:

| Role | Email | Password |
|------|-------|----------|
| **DOSEN** | `dosen@kampus.ac.id` | `password123` |
| **MAHASISWA** | `mhs@kampus.ac.id` | `password123` |

---

## 🌐 Daftar Endpoint

### Auth
| Method | Endpoint | Akses | Status (Sukses) |
|--------|----------|-------|-----------------|
| POST | `/auth/register` | Publik | 201 |
| POST | `/auth/login` | Publik | 200 |

### Laboratorium
| Method | Endpoint | Akses | Status (Sukses) |
|--------|----------|-------|-----------------|
| GET | `/api/laboratorium` | Publik | 200 |
| GET | `/api/laboratorium/:id` | Publik | 200 |
| POST | `/api/laboratorium` | Publik | 201 |
| PUT | `/api/laboratorium/:id` | Publik | 200 |
| PATCH | `/api/laboratorium/:id` | Publik | 200 |
| DELETE | `/api/laboratorium/:id` | Publik | 204 |

### Protected (Wajib JWT Token)
| Method | Endpoint | Role Diizinkan | Status (Sukses) |
|--------|----------|----------------|-----------------|
| GET | `/protected/me` | DOSEN, MAHASISWA | 200 |
| GET | `/protected/pengguna` | **Hanya DOSEN** | 200 |

---

## 🧪 Panduan Pengujian (Berdasarkan Syarat UTS)

Jalankan server terlebih dahulu (`npm start`). Gunakan terminal (disarankan Git Bash atau Linux) untuk mengeksekusi perintah `curl` berikut.

### 1. Login dengan kredensial benar → (200 & Token)
```bash
curl.exe -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}'
```

response:
```json
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 3
RateLimit-Reset: 816
Content-Type: application/json; charset=utf-8
Content-Length: 421
ETag: W/"1a5-svg+F9hDFiM7S3/fQSID9C838iA"
Date: Sat, 12 Dec 2026 12:17:40 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 1,
      "email": "dosen@kampus.ac.id",
      "name": "Dosen Budi",
      "role": "DOSEN",
      "createdAt": "2026-12-12T11:52:33.543Z",
      "updatedAt": "2026-12-12T11:52:33.543Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTcwNzc4NjAsImV4cCI6MTc5NzA3ODc2MH0.LDhG3K_seaIvU2PLo3AHZYRRnGozqDaFUwmQCnmDY74"
  }
}
```

### 2. Register dengan field role → (400)
```bash
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"baru@kampus.ac.id","password":"password123","role":"DOSEN"}'
```
response:
```json
HTTP/1.1 400 Bad Request
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 1
RateLimit-Reset: 519
Content-Type: application/json; charset=utf-8
Content-Length: 117
ETag: W/"75-SUg7lbFebP8WP+IX1mumoDJLT18"
Date: Sat, 12 Dec 2026 12:22:37 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Validasi input gagal","errors":[{"field":"role","message":"field tidak dikenali: role"}]}
```

### 3. Login dengan password salah → (401)
```bash
curl.exe -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"salah"}'
```
response:
```json
HTTP/1.1 401 Unauthorized
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 0
RateLimit-Reset: 366
Content-Type: application/json; charset=utf-8
Content-Length: 55
ETag: W/"37-YJhyp7xnPFchDkoc3RFJ12o0wSE"
Date: Sat, 12 Dec 2026 12:25:10 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Email atau password salah"}
```

### 4. Register dengan email yang sama → (409)
```bash
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}'
```
response:
```json
HTTP/1.1 409 Conflict
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 99
RateLimit-Reset: 900
Content-Type: application/json; charset=utf-8
Content-Length: 114
ETag: W/"72-WCUHKgMqcKG2JtoOI6VBsZG5v0I"
Date: Sat, 12 Dec 2026 12:28:22 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Email sudah terdaftar","errors":[{"field":"email","message":"email sudah digunakan"}]}
```

### 5. Register dengan email tidak valid → (400)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" -d "{\"email\":\"bukan-email\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 98
RateLimit-Reset: 847
Content-Type: application/json; charset=utf-8
Content-Length: 116
ETag: W/"74-gR4/6XaLqQ1tXxV+LrXCQXLT2no"
Date: Sat, 12 Dec 2026 12:29:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Validasi input gagal","errors":[{"field":"email","message":"format email tidak valid"}]}
```

### 6. `/protected/me` dengan token dosen → (200)
```bash
curl.exe -i http://localhost:3008/protected/me \
  -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK                                                                              
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 92
RateLimit-Reset: 522
Content-Type: application/json; charset=utf-8
Content-Length: 176
ETag: W/"b0-e3q8UEWlwgAxrmtksTmYiHxiJn0"
Date: Sat, 12 Dec 2026 12:34:41 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Data profil berhasil diambil",
  "data": {
    "id": 1,
    "email": "dosen@kampus.ac.id",
    "name": "Dosen Budi",
    "role": "DOSEN",
    "createdAt": "2026-12-12T11:52:33.543Z"
  }
}
```

### 7. `/protected/me` tanpa token → (401)
```bash
curl.exe -i http://localhost:3008/protected/me
```
response:
```json
HTTP/1.1 401 Unauthorized
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 91
RateLimit-Reset: 462
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-tnsMtvho3sD9caYfFAQtSXAHjpU"
Date: Sat, 12 Dec 2026 12:35:40 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token akses tidak disediakan"}
```

### 8. `/protected/me` dengan token diubah satu karakter → (401)
```bash
curl.exe -i http://localhost:3008/protected/me -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTcwNzc4NjAsImV4cCI6MTc5NzA3ODc2MH0.LDhG3K_seaIvU2PLo3AHZYRRnGozqDaFUwmQCnmDY74"
```
response:
```json
HTTP/1.1 401 Unauthorized
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 90
RateLimit-Reset: 404
Content-Type: application/json; charset=utf-8
Content-Length: 64
ETag: W/"40-NPICGC92i/XMhxdFJ06hvtweeqI"
Date: Sat, 12 Dec 2026 12:36:38 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token tidak valid atau kedaluwarsa"}
```

### 9. `/protected/pengguna` dengan token dosen → (200)
```bash
curl.exe -i http://localhost:3008/protected/pengguna -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 89
RateLimit-Reset: 352
Content-Type: application/json; charset=utf-8
Content-Length: 310
ETag: W/"136-e9avbYYYHxcmc8oBltZ+BekjVw8"
Date: Sat, 12 Dec 2026 12:37:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Daftar pengguna berhasil diambil (Khusus Dosen)",
  "data": [
    {
      "id": 1,
      "email": "dosen@kampus.ac.id",
      "name": "Dosen Budi",
      "role": "DOSEN",
      "createdAt": "2026-12-12T11:52:33.543Z"
    },
    {
      "id": 2,
      "email": "mhs@kampus.ac.id",
      "name": "Mhs Cinta",
      "role": "MAHASISWA",
      "createdAt": "2026-12-12T11:52:33.543Z"
    }
  ]
}
```

### 10. `/protected/pengguna` dengan token mahasiswa → (403)
*(Login dulu sebagai mahasiswa, lalu simpan tokennya)*
```bash
# Login Mahasiswa
curl.exe -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"mhs@kampus.ac.id","password":"password123"}'

# Simpan token ke variabel TOKEN_MHS

    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyIiwiZW1haWwiOiJtaHNAa2FtcHVzLmFjLmlkIiwicm9sZSI6Ik1BSEFTSVNXQSIsImlhdCI6MTc5NzA3OTE1NSwiZXhwIjoxNzk3MDgwMDU1fQ._mZMFifJFUSvN2Q6ORF-7dPhzMfbZd99v4vIxMFS6e0"

# Tes endpoint (Akan menghasilkan 403 Forbidden)
curl.exe -i http://localhost:3008/protected/pengguna -H "Authorization: Bearer $TOKEN_MHS"
```
response:
```json
HTTP/1.1 403 Forbidden
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 87
RateLimit-Reset: 109
Content-Type: application/json; charset=utf-8
Content-Length: 98
ETag: W/"62-bEXeTDH0JFW2NFWVAqwzHxP1B2I"
Date: Sat, 12 Dec 2026 12:41:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini"}
```

### 11. Uji Rate Limiter Auth → (429 Too Many Requests)
*Lakukan request login lebih dari 5 kali dalam 15 menit.*
```bash
for i in {1..7}; do
  curl -s -o /dev/null -w "Request $i: HTTP %{http_code}\n" -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"salah"}'
done
```
response:
```json
Request 1 : HTTP 401
Request 2 : HTTP 401
Request 3 : HTTP 401
Request 4 : HTTP 401
Request 5 : HTTP 401
Request 6 : HTTP 429
Request 7 : HTTP 429
```

### 12. Uji Status Code DELETE → (204 No Content)
```bash
curl.exe -i -X DELETE http://localhost:3008/api/laboratorium/1
```
response:
```json
HTTP/1.1 204 No Content
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 92
RateLimit-Reset: 828
Date: Sat, 12 Dec 2026 12:47:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

---

## 📊 Standar Status Code Keseluruhan

| Status | Kapan Terjadi |
|--------|---------------|
| 200 | GET, PUT, PATCH, Login sukses |
| 201 | POST Create (Laboratorium/Register) sukses |
| 204 | DELETE sukses (Tanpa body) |
| 400 | Validasi gagal / Input tidak valid / Format JSON rusak |
| 401 | Tidak ada token / Token invalid / Password salah |
| 403 | Token valid, tapi Role tidak diizinkan (Forbidden) |
| 404 | Resource / Route tidak ditemukan |
| 409 | Konflik (Email sudah terdaftar) |
| 429 | Terlalu banyak request (Rate Limit tercapai) |
| 500 | Error server (Detail error disembunyikan) |