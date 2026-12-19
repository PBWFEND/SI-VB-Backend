# Mini Project UTS — REST API Laboratorium + Auth RBAC

Backend REST API dengan pola route → validator → controller → service → Prisma.
Domain: Laboratorium, Auth (JWT), dan Role-Based Access Control (RBAC).
Database: SQLite· Runtime: TypeScript/Node.js.

---

## Prasyarat

| Tool | Versi minimum | Cek |
|------|---------------|-----|
| Node.js | 18 | `node -v` |
| npm | 9 | `npm -v` |
| Git | — | `git --version` |

---

## Cara Menjalankan

```bash
# 1. Install dependency
npm install

# 2. Salin environment
cp .env.example .env
# Lalu edit .env dan isi JWT_SECRET (minimal 32 karakter acak)

# 3. Migrasi database & generate Prisma Client
npx prisma migrate dev --name init
npx prisma generate

# 4. Seed data awal (Laboratorium & User Dummy)
npx prisma db seed

# 5. Jalankan server
npm start
# → API berjalan di http://localhost:3008
```

---

## Fitur Keamanan

| Aspek | Implementasi |
|-------|-------------|
| **Hashing password** | **bcrypt** (`bcryptjs`), salt rounds 10 |
| **JWT Token** | Masa berlaku singkat (`15m`), ditandatangani dengan `HS256` |
| **Role-Based Access Control** | Middleware `authorize` untuk membatasi akses endpoint berdasarkan role (`DOSEN` / `MAHASISWA`) |
| **Proteksi Field** | Field `role` **tidak bisa** diinput saat register publik (menghindari *privilege escalation*). Role default adalah `MAHASISWA`. |
| **Response Aman** | Response user tidak pernah memuat field `password` maupun hash-nya |
| **Anti User Enumeration** | Login gagal selalu `401 "Email atau password salah"` (tidak membedakan email tidak ada vs password salah) |
| **Validasi Ketat** | `typeof` gate, tidak ada coercion, validasi regex email & panjang password |

---

## Akun Dummy (Hasil Seed)

Gunakan akun ini untuk pengujian:

| Role | Email | Password |
|------|-------|----------|
| **DOSEN** | `dosen@kampus.ac.id` | `password123` |
| **MAHASISWA** | `mhs@kampus.ac.id` | `password123` |

---

## Endpoint

### Auth (Publik)
| Method | Endpoint | Sukses | Error | Body |
|--------|----------|--------|-------|------|
| POST | `/auth/register` | 201 | 400, 409 | `{ email, password, name? }` |
| POST | `/auth/login` | 200 | 400, 401 | `{ email, password }` |

### Laboratorium (Publik)
| Method | Endpoint | Sukses | Error |
|--------|----------|--------|-------|
| GET | `/api/laboratorium` | 200 | 400 |
| GET | `/api/laboratorium/:id` | 200 | 400, 404 |
| POST | `/api/laboratorium` | 201 | 400 |
| PUT | `/api/laboratorium/:id` | 200 | 400, 404 |
| PATCH | `/api/laboratorium/:id` | 200 | 400, 404 |
| DELETE | `/api/laboratorium/:id` | 204 | 400, 404 |

### Protected (Wajib Token)
| Method | Endpoint | Akses Role | Sukses | Error |
|--------|----------|------------|--------|-------|
| GET | `/protected/me` | DOSEN, MAHASISWA | 200 | 401 |
| GET | `/protected/pengguna` | **Hanya DOSEN** | 200 | 401, 403 |

---

## 🧪 Panduan Pengujian (Berdasarkan Syarat)

Jalankan server (`npm start`), lalu eksekusi perintah `curl` berikut di terminal (disarankan Git Bash atau terminal Linux/macOS).

### 1. Login dengan kredensial benar → (200 & Token)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"dosen@kampus.ac.id\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 421
ETag: W/"1a5-rmvLjVSBIDim4KvSE67VfMjMu8E"
Date: Sat, 05 Dec 2026 14:56:47 GMT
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
      "createdAt": "2026-12-05T14:53:38.175Z",
      "updatedAt": "2026-12-05T14:53:38.175Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTY0ODI2MDcsImV4cCI6MTc5NjQ4MzUwN30.QZQ4BW1Bk3bgg_72gjSqsLqd2jy3LM8w8OaE_Ie5G40"
  }
}
```

### 2. Register dengan field role → (400)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" -d "{\"email\":\"baru@kampus.ac.id\",\"password\":\"password123\",\"role\":\"DOSEN\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 117
ETag: W/"75-SUg7lbFebP8WP+IX1mumoDJLT18"
Date: Sat, 05 Dec 2026 15:01:41 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Validasi input gagal","errors":[{"field":"role","message":"field tidak dikenali: role"}]}
```

### 3. Login dengan password salah → (401)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"dosen@kampus.ac.id\",\"password\":\"salah\"}"
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 55
ETag: W/"37-YJhyp7xnPFchDkoc3RFJ12o0wSE"
Date: Sat, 05 Dec 2026 15:03:01 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Email atau password salah"}
```

### 4. Register dengan email yang sama → (409)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" -d "{\"email\":\"dosen@kampus.ac.id\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 409 Conflict
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 114
ETag: W/"72-WCUHKgMqcKG2JtoOI6VBsZG5v0I"
Date: Sat, 05 Dec 2026 15:04:06 GMT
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
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 116
ETag: W/"74-gR4/6XaLqQ1tXxV+LrXCQXLT2no"
Date: Sat, 05 Dec 2026 15:05:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Validasi input gagal","errors":[{"field":"email","message":"format email tidak valid"}]}
```

### 6. `/protected/me` dengan token dosen → (200)
```bash
curl.exe -i http://localhost:3008/protected/me \ -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 176
ETag: W/"b0-GPQ/1UV3wg6NcKaSxRll/UrthNU"
Date: Sat, 05 Dec 2026 15:17:35 GMT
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
    "createdAt": "2026-12-05T14:53:38.175Z"
  }
}
```

### 7. `/protected/me` tanpa token → (401)
```bash
curl -i http://localhost:3008/protected/me
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-tnsMtvho3sD9caYfFAQtSXAHjpU"
Date: Sat, 05 Dec 2026 15:07:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token akses tidak disediakan"}
```

### 8. `/protected/me` dengan token diubah satu karakter → (401)
```bash
curl.exe -i http://localhost:3008/protected/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...X"
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-tnsMtvho3sD9caYfFAQtSXAHjpU"
Date: Sat, 05 Dec 2026 15:19:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Token akses tidak disediakan"}
```

### 9. `/protected/pengguna` dengan token dosen → (200)
```bash
curl.exe -i http://localhost:3008/protected/pengguna -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 310
ETag: W/"136-YsjXLvyk/6Uf2+dxdlFebXYICaY"
Date: Sat, 05 Dec 2026 15:20:23 GMT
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
      "createdAt": "2026-12-05T14:53:38.175Z"
    },
    {
      "id": 2,
      "email": "mhs@kampus.ac.id",
      "name": "Mhs Cinta",
      "role": "MAHASISWA",
      "createdAt": "2026-12-05T14:53:38.175Z"
    }
  ]
}
```

### 10. `/protected/pengguna` dengan token mahasiswa → (403)
```bash
# Login Mahasiswa
curl.exe --% -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"mhs@kampus.ac.id\",\"password\":\"password123\"}"
```
response:
```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 425
ETag: W/"1a9-S6t2hJO1//RVT5y360k9s+Wdw+Y"
Date: Sat, 05 Dec 2026 15:22:51 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": 2,
      "email": "mhs@kampus.ac.id",
      "name": "Mhs Cinta",
      "role": "MAHASISWA",
      "createdAt": "2026-12-05T14:53:38.175Z",
      "updatedAt": "2026-12-05T14:53:38.175Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyIiwiZW1haWwiOiJtaHNAa2FtcHVzLmFjLmlkIiwicm9sZSI6Ik1BSEFTSVNXQSIsImlhdCI6MTc5NjQ4NDE3MSwiZXhwIjoxNzk2NDg1MDcxfQ.QkrdX1XSLTDd5Hs7hUHvb_pDX0DisJbHbLKDVyWFi_M"
  }
}
```


```bash
# Tes endpoint (Akan menghasilkan 403 Forbidden)
curl -i http://localhost:3008/protected/pengguna \
  -H "Authorization: Bearer $TOKEN_MHS"
```
response:
```json
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 98
ETag: W/"62-bEXeTDH0JFW2NFWVAqwzHxP1B2I"
Date: Sat, 05 Dec 2026 15:26:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini"}
```
---

## Skema Database

### `User`
| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | Int | PK, autoincrement |
| `email` | String | **@unique** (unique constraint) |
| `password` | String | bcrypt hash |
| `name` | String? | Opsional |
| `role` | Enum | `DOSEN` / `MAHASISWA` (default: MAHASISWA) |
| `createdAt` | DateTime | auto |
| `updatedAt` | DateTime | auto |

### `Laboratorium`
| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | Int | PK, autoincrement |
| `nama` | String | Nama laboratorium |
| `kapasitas` | Int | Jumlah kursi |
| `lokasi` | String | Gedung & lantai |
| `status` | String | default `"tersedia"` |
| `createdAt` | DateTime | auto |
| `updatedAt` | DateTime | auto |

---

## Status Code

| Status | Kapan |
|--------|-------|
| 200 | GET / PUT / PATCH / Login sukses |
| 201 | POST create (Laboratorium/Register) sukses |
| 204 | DELETE sukses (tanpa body) |
| 400 | Validasi gagal / Input tidak sesuai |
| 401 | Tidak ada token / Token tidak valid / Password salah |
| 403 | Token valid, tapi Role tidak diizinkan (Forbidden) |
| 404 | Resource tidak ditemukan |
| 409 | Konflik (Email sudah terdaftar) |
| 500 | Error server |