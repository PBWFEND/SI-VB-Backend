# Mini Project UTS — REST API Laboratorium

Backend REST API dengan pola berlapis: route → validator → controller → service → Prisma, dilengkapi Auth JWT, RBAC, Security Layer, Operational Resilience, dan Test Suite.

- Database: SQLite (Prisma)
- Runtime: TypeScript / Node.js 18+
- Port default: `3008`

---

## Prasyarat

- Node.js 18+
- npm 9+

---

## Menjalankan / SETUP

```bash
npm install
cp .env.example .env
# Edit .env → isi JWT_SECRET (min 32 karakter)

npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed

npm start
# → API berjalan di http://localhost:3008
```

Mode dev:
```bash
npm run dev
```

---

## Environment Variables

```env
DATABASE_URL="file:./dev.db"
PORT=3008
NODE_ENV=development
JWT_SECRET="ganti-dengan-string-acak-panjang-minimal-32-karakter-anda"
JWT_EXPIRES_IN="15m"
CORS_ORIGINS="http://localhost:3000,http://localhost:5173"
SHUTDOWN_TIMEOUT_MS=10000
```

---

## Akun Dummy (Seed)

| Role | Email | Password |
|------|-------|----------|
| DOSEN | `dosen@kampus.ac.id` | `password123` |
| MAHASISWA | `mhs@kampus.ac.id` | `password123` |

---

## Endpoint

### Auth
| Method | Endpoint | Sukses |
|--------|----------|--------|
| POST | `/auth/register` | 201 |
| POST | `/auth/login` | 200 |

### Laboratorium
| Method | Endpoint | Sukses |
|--------|----------|--------|
| GET | `/api/laboratorium` | 200 |
| GET | `/api/laboratorium/:id` | 200 |
| POST | `/api/laboratorium` | 201 |
| PUT | `/api/laboratorium/:id` | 200 |
| PATCH | `/api/laboratorium/:id` | 200 |
| DELETE | `/api/laboratorium/:id` | 204 |

### Protected (Bearer Token)
| Method | Endpoint | Role | Sukses |
|--------|----------|------|--------|
| GET | `/protected/me` | DOSEN, MAHASISWA | 200 |
| GET | `/protected/pengguna` | DOSEN | 200 |

---


## 📮 Menjalankan Pengujian dengan Postman

Koleksi dan environment tersedia di folder `postman/`:

- `postman/Mini-Project.postman_collection.json`
- `postman/Mini-Project.postman_environment.json`

### Langkah
1. Pastikan server berjalan (`npm start`).
2. Buka Postman → **Import** → pilih kedua file di atas.
3. Pilih environment **"Mini Project Local"** di pojok kanan atas.
4. Jalankan item-item dalam collection:
   - **Auth** → `Login Dosen — Positive` (otomatis menyimpan `tokenDosen`), `Login Mahasiswa — Positive` (menyimpan `tokenMhs`)
   - **Laboratorium** → jalankan berurutan untuk create/list/delete
   - **Protected** → memakai `tokenDosen`/`tokenMhs` dari langkah sebelumnya
5. Atau klik kanan collection → **Run collection** untuk eksekusi otomatis semua test.

Setiap request memiliki **test script** built-in yang memeriksa status code dan struktur response.

---

## Status Code

| Status | Kapan |
|--------|-------|
| 200 | GET, PUT, PATCH, Login |
| 201 | POST Create (Laboratorium/Register) |
| 204 | DELETE (tanpa body) |
| 400 | Validasi gagal / format JSON rusak |
| 401 | Tanpa token / token invalid / password salah |
| 403 | Role tidak diizinkan |
| 404 | Resource / route tidak ditemukan |
| 409 | Konflik (email duplikat) |
| 429 | Rate limit tercapai |
| 500 | Error server (detail internal disembunyikan) |
| 503 | Database tidak tersedia |

---

## Troubleshooting Test

| Masalah | Solusi |
|---------|--------|
| `Cannot find module '@prisma/client'` | Jalankan `npx prisma generate` |
| `SQLITE_ERROR: no such table` | Jalankan `npx prisma migrate deploy` |
| Test gagal login (401) | Jalankan `npx prisma db seed` |
| `Jest did not exit one second after...` | Sudah di-handle dengan `--forceExit` |
| `Environment variable JWT_SECRET wajib diisi` | Pastikan `.env` ada dan berisi `JWT_SECRET` |

---

## Struktur Folder

```text
mini-project/
├── app.ts
├── server.ts
├── client.ts
├── prisma.config.ts
├── package.json
├── jest.config.js
├── tsconfig.json
├── .env / .env.example / .gitignore
├── README.md
├── postman/
│   ├── Mini-Project.postman_collection.json
│   └── Mini-Project.postman_environment.json
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── tests/
│   ├── helpers.ts
│   ├── auth.test.ts
│   ├── laboratorium.test.ts
│   ├── contract.test.ts
│   └── idempotency.test.ts
└── src/
    ├── config/env.ts
    ├── routes/
    ├── controller/
    ├── service/
    ├── validators/
    ├── middlewares/
    ├── utils/
    └── types/
```

### Menjalankan Server untuk Uji Endpoint Utama
# 🔐 AUTH
1. Register — Positive (201)
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"manual-test@kampus.ac.id","password":"password123","name":"Manual User"}'

hasilnya:
```json
HTTP/1.1 201 Created
X-Request-Id: 15db266e-348f-4036-b41f-ee93eb305797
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 4
RateLimit-Reset: 900
Location: /auth/users/3
Content-Type: application/json; charset=utf-8
Content-Length: 450
ETag: W/"1c2-fl/d4Q/yfnmMJJzY5OAaNsdVzdA"
Date: Sun, 20 Dec 2026 14:51:58 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": 3,
      "email": "manual-test@kampus.ac.id",
      "name": "Manual User",
      "role": "MAHASISWA",
      "createdAt": "2026-12-20T14:51:58.931Z",
      "updatedAt": "2026-12-20T14:51:58.931Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzIiwiZW1haWwiOiJtYW51YWwtdGVzdEBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiTUFIQVNJU1dBIiwiaWF0IjoxNzk3Nzc4MzE4LCJleHAiOjE3OTc3NzkyMTh9.KgRbZbOhohZm18813ihFqfj2n8TTRXUxQMRbKsknfQo"
  }
}
```
2. Register — Email tidak valid (400)
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"bukan-email","password":"password123"}'

hasilnya:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: 14929d32-0a21-4d58-9088-8a96abf53ea1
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 3
RateLimit-Reset: 573
Content-Type: application/json; charset=utf-8
Content-Length: 142
ETag: W/"8e-qsxGKtLwQiWlknWA2ECnEq/BKF0"
Date: Sun, 20 Dec 2026 14:57:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Validasi input gagal","errors":[{"field":"email","message":"format email tidak valid"}]}
```

3. Register — Field role ditolak (400)
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"role-test@kampus.ac.id","password":"password123","role":"DOSEN"}'

hasilnya:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: af2d3b81-e50e-42e1-bc1e-f6152164bad4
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 2
RateLimit-Reset: 429
Content-Type: application/json; charset=utf-8
Content-Length: 143
ETag: W/"8f-F2U5h6MxzyOFZwdjTQjv1E37DZo"
Date: Sun, 20 Dec 2026 14:59:50 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Validasi input gagal","errors":[{"field":"role","message":"field tidak dikenali: role"}]}
```

4. Login Dosen — Positive (200 + token)
curl.exe -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}'

Simpan token:
"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTc3Nzg5NjcsImV4cCI6MTc5Nzc3OTg2N30.FpKaXqdBcWCAkOnwiGCzOBiLKhttBwjPgOsrHIq_QEE"

TOKEN_DOSEN=$(curl -s -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}' \
  | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "TOKEN_DOSEN=$TOKEN_DOSEN"

hasilnya:
```json
HTTP/1.1 200 OK                                                                                 
X-Request-Id: c9c83aa3-9c81-407d-848a-abb7058ddc33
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 94
RateLimit-Reset: 94
Content-Type: application/json; charset=utf-8
Content-Length: 176
ETag: W/"b0-dMltdwflaqryFsO2gawPBfO0tG8"
Date: Sun, 20 Dec 2026 15:05:25 GMT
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
    "createdAt": "2026-12-20T14:37:56.608Z"
  }
}
```

# 🏫 LABORATORIUM
1. List (200)
curl.exe -i http://localhost:3008/api/laboratorium

hasilnya:
```json
HTTP/1.1 200 OK
X-Request-Id: f4b0beec-61f7-4de8-94a4-f2afc3aedf5a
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 93
RateLimit-Reset: 5
Content-Type: application/json; charset=utf-8
Content-Length: 621
ETag: W/"26d-xDedLD82LTGxS9HUREPXeg42OTs"
Date: Sun, 20 Dec 2026 15:06:54 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Daftar laboratorium berhasil diambil",
  "data": [
    {
      "id": 1,
      "nama": "Lab Rekayasa Perangkat Lunak",
      "kapasitas": 40,
      "lokasi": "Gedung A Lantai 2",
      "status": "tersedia",
      "createdAt": "2026-12-20T14:37:56.442Z",
      "updatedAt": "2026-12-20T14:37:56.442Z"
    },
    {
      "id": 2,
      "nama": "Lab Jaringan Komputer",
      "kapasitas": 30,
      "lokasi": "Gedung B Lantai 1",
      "status": "tersedia",
      "createdAt": "2026-12-20T14:37:56.442Z",
      "updatedAt": "2026-12-20T14:37:56.442Z"
    },
    {
      "id": 3,
      "nama": "Lab Multimedia",
      "kapasitas": 25,
      "lokasi": "Gedung C Lantai 3",
      "status": "perbaikan",
      "createdAt": "2026-12-20T14:37:56.442Z",
      "updatedAt": "2026-12-20T14:37:56.442Z"
    }
  ]
}
```

2. Create — Positive (201)
curl.exe -i -X POST http://localhost:3008/api/laboratorium \
  -H "Content-Type: application/json" \
  -d '{"nama":"Lab Manual Test","kapasitas":30,"lokasi":"Gedung M Lantai 1"}'

hasilnya:
```json
HTTP/1.1 201 Created
X-Request-Id: 95e042cc-4deb-4a7e-abd0-713801b4902e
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 99
RateLimit-Reset: 900
Location: /api/laboratorium/4
Content-Type: application/json; charset=utf-8
Content-Length: 240
ETag: W/"f0-3DFs2zOybwlT4bUVObMgcg0odQU"
Date: Sun, 20 Dec 2026 15:07:46 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Laboratorium berhasil dibuat",
  "data": {
    "id": 4,
    "nama": "Lab Manual Test",
    "kapasitas": 30,
    "lokasi": "Gedung M Lantai 1",
    "status": "tersedia",
    "createdAt": "2026-12-20T15:07:46.180Z",
    "updatedAt": "2026-12-20T15:07:46.180Z"
  }
}
```

3. Create — Field tidak dikenali (400)
curl.exe -i -X POST http://localhost:3008/api/laboratorium \
  -H "Content-Type: application/json" \
  -d '{"nama":"Lab Manual","kapasitas":30,"lokasi":"Gedung M","hacker":"true"}'

hasilnya:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: a19dcc74-9ee9-4492-9557-05ace50fe58c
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 98
RateLimit-Reset: 846
Content-Type: application/json; charset=utf-8
Content-Length: 147
ETag: W/"93-yHN69wfCDX24SXHlG7wthsG17Vg"
Date: Sun, 20 Dec 2026 15:08:40 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Validasi input gagal","errors":[{"field":"hacker","message":"field tidak dikenali: hacker"}]}
```

4. Delete — Positive
curl.exe -i -X DELETE http://localhost:3008/api/laboratorium/4

```json
HTTP/1.1 204 No Content
X-Request-Id: ce943866-98ad-481b-94ca-2e9a69cd84c0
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 97
RateLimit-Reset: 805
Date: Sun, 20 Dec 2026 15:09:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

## Uji Kontrak Response
# 400 — VALIDATION_ERROR
curl.exe -s -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"x","password":"1"}'

hasilnya:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: 24e17d23-5a12-4cf3-8007-c6e5eae4ef49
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 4
RateLimit-Reset: 900
Content-Type: application/json; charset=utf-8
Content-Length: 203
ETag: W/"cb-wY2JEauCrm1PlZc80FoGbkTB7gU"
Date: Sun, 20 Dec 2026 15:10:23 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Validasi input gagal",
  "errors": [
    {
      "field": "email",
      "message": "format email tidak valid"
    },
    {
      "field": "password",
      "message": "password minimal 8 karakter"
    }
  ]
}
``` 

# 401 — UNAUTHORIZED
curl.exe -s http://localhost:3008/protected/me 

hasilnya:
```json
{"success":false,"code":"UNAUTHORIZED","message":"Token akses tidak disediakan"}
```

# 403 — FORBIDDEN
curl.exe -s http://localhost:3008/protected/pengguna \
  -H "Authorization: Bearer $TOKEN_MHS" 

hasilnya:
```json
HTTP/1.1 403 Forbidden
X-Request-Id: 58fa26c1-ab1c-4a29-8f41-9debe7564080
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 100;w=900
RateLimit-Limit: 100
RateLimit-Remaining: 91
RateLimit-Reset: 532
Content-Type: application/json; charset=utf-8
Content-Length: 117
ETag: W/"75-U82phzsAhallFX3MlJL1AiglktE"
Date: Sun, 20 Dec 2026 15:13:54 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"FORBIDDEN","message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini"}
```

# 404 — NOT_FOUND (resource)
curl.exe -s http://localhost:3008/api/laboratorium/10 

hasilnya:
```json
{"success":false,"code":"NOT_FOUND","message":"Laboratorium dengan id 10 tidak ditemukan"}
```

# 404 — NOT_FOUND (route)
curl.exe -s http://localhost:3008/route-tidak-ada .

hasilnya:
```json
{"success":false,"code":"NOT_FOUND","message":"Route GET /route-tidak-ada tidak ditemukan"}
```

# 409 — CONFLICT (email duplikat)
curl.exe -s -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}' 

hasilnya:
```json
HTTP/1.1 409 Conflict
X-Request-Id: 4817c570-fea1-4bd7-93c8-f6c810be9847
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
Access-Control-Expose-Headers: X-Request-Id
RateLimit-Policy: 5;w=900
RateLimit-Limit: 5
RateLimit-Remaining: 2
RateLimit-Reset: 517
Content-Type: application/json; charset=utf-8
Content-Length: 132
ETag: W/"84-c7S+q19zXkbxLW+zqGg7dcdT/G8"
Date: Sun, 20 Dec 2026 15:16:47 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"CONFLICT","message":"Email sudah terdaftar","errors":[{"field":"email","message":"email sudah digunakan"}]}
```

## HASIL PENGUJIAN
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan13\mini_project> npm start    
npm notice run mini-project@1.0.0 start
npm notice run tsx server.ts
{"timestamp":"2026-12-20T14:49:49.896Z","level":"info","message":"Server started","context":"server","port":3008,"nodeEnv":"development"}
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
prisma:query INSERT INTO `main`.`User` (`email`, `password`, `name`, `role`, `createdAt`, `updatedAt`) VALUES (?,?,?,?,?,?) RETURNING `id` AS `id`, `email` AS `email`, `password` AS `password`, `name` AS `name`, `role` AS `role`, `createdAt` AS `createdAt`, `updatedAt` AS `updatedAt`
{"timestamp":"2026-12-20T14:51:58.978Z","level":"info","message":"HTTP request completed","context":"http","requestId":"15db266e-348f-4036-b41f-ee93eb305797","method":"POST","path":"/auth/register","statusCode":201,"durationMs":497.18,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T14:57:25.850Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"14929d32-0a21-4d58-9088-8a96abf53ea1","code":"VALIDATION_ERROR","statusCode":400,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-20T14:57:25.881Z","level":"info","message":"HTTP request completed","context":"http","requestId":"14929d32-0a21-4d58-9088-8a96abf53ea1","method":"POST","path":"/auth/register","statusCode":400,"durationMs":116.98,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T14:59:50.005Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"af2d3b81-e50e-42e1-bc1e-f6152164bad4","code":"VALIDATION_ERROR","statusCode":400,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-20T14:59:50.014Z","level":"info","message":"HTTP request completed","context":"http","requestId":"af2d3b81-e50e-42e1-bc1e-f6152164bad4","method":"POST","path":"/auth/register","statusCode":400,"durationMs":27.94,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:02:47.584Z","level":"info","message":"HTTP request completed","context":"http","requestId":"9665d246-f738-4750-b7c2-73d93db3fc8d","method":"POST","path":"/auth/login","statusCode":200,"durationMs":879.87,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:05:04.454Z","level":"warn","message":"Token akses tidak disediakan","context":"errorHandler","requestId":"6eb7351d-dd60-41ce-ae22-a223c58617b1","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/me","method":"GET"}
{"timestamp":"2026-12-20T15:05:04.459Z","level":"info","message":"HTTP request completed","context":"http","requestId":"6eb7351d-dd60-41ce-ae22-a223c58617b1","method":"GET","path":"/protected/me","statusCode":401,"durationMs":19.81,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt` FROM `main`.`User` WHERE (`main`.`User`.`id` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:05:25.686Z","level":"info","message":"HTTP request completed","context":"http","requestId":"c9c83aa3-9c81-407d-848a-abb7058ddc33","method":"GET","path":"/protected/me","statusCode":200,"durationMs":47.54,"ip":"::1","userAgent":"curl/8.13.0","userId":"1"}
prisma:query SELECT 1
prisma:query SELECT `main`.`Laboratorium`.`id`, `main`.`Laboratorium`.`nama`, `main`.`Laboratorium`.`kapasitas`, `main`.`Laboratorium`.`lokasi`, `main`.`Laboratorium`.`status`, `main`.`Laboratorium`.`createdAt`, `main`.`Laboratorium`.`updatedAt` FROM `main`.`Laboratorium` WHERE 1=1 ORDER BY `main`.`Laboratorium`.`id` ASC LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:06:54.683Z","level":"info","message":"HTTP request completed","context":"http","requestId":"f4b0beec-61f7-4de8-94a4-f2afc3aedf5a","method":"GET","path":"/api/laboratorium","statusCode":200,"durationMs":31.89,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query INSERT INTO `main`.`Laboratorium` (`nama`, `kapasitas`, `lokasi`, `status`, `createdAt`, `updatedAt`) VALUES (?,?,?,?,?,?) RETURNING `id` AS `id`, `nama` AS `nama`, `kapasitas` AS `kapasitas`, `lokasi` AS `lokasi`, `status` AS `status`, `createdAt` AS `createdAt`, `updatedAt` AS `updatedAt`
{"timestamp":"2026-12-20T15:07:46.216Z","level":"info","message":"HTTP request completed","context":"http","requestId":"95e042cc-4deb-4a7e-abd0-713801b4902e","method":"POST","path":"/api/laboratorium","statusCode":201,"durationMs":53.85,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:08:40.198Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"a19dcc74-9ee9-4492-9557-05ace50fe58c","code":"VALIDATION_ERROR","statusCode":400,"path":"/api/laboratorium","method":"POST"}
{"timestamp":"2026-12-20T15:08:40.199Z","level":"info","message":"HTTP request completed","context":"http","requestId":"a19dcc74-9ee9-4492-9557-05ace50fe58c","method":"POST","path":"/api/laboratorium","statusCode":400,"durationMs":4.45,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query DELETE FROM `main`.`Laboratorium` WHERE (`main`.`Laboratorium`.`id` = ? AND 1=1) RETURNING `id` AS `id`, `nama` AS `nama`, `kapasitas` AS `kapasitas`, `lokasi` AS `lokasi`, `status` AS `status`, `createdAt` AS `createdAt`, `updatedAt` AS `updatedAt`
{"timestamp":"2026-12-20T15:09:21.431Z","level":"info","message":"HTTP request completed","context":"http","requestId":"ce943866-98ad-481b-94ca-2e9a69cd84c0","method":"DELETE","path":"/api/laboratorium/4","statusCode":204,"durationMs":35.06,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:10:23.731Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"24e17d23-5a12-4cf3-8007-c6e5eae4ef49","code":"VALIDATION_ERROR","statusCode":400,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-20T15:10:23.732Z","level":"info","message":"HTTP request completed","context":"http","requestId":"24e17d23-5a12-4cf3-8007-c6e5eae4ef49","method":"POST","path":"/auth/register","statusCode":400,"durationMs":5.66,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:10:46.811Z","level":"warn","message":"Token akses tidak disediakan","context":"errorHandler","requestId":"2594e9e6-2fbf-4742-bd4a-904a16ff1e85","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/me","method":"GET"}
{"timestamp":"2026-12-20T15:10:46.812Z","level":"info","message":"HTTP request completed","context":"http","requestId":"2594e9e6-2fbf-4742-bd4a-904a16ff1e85","method":"GET","path":"/protected/me","statusCode":401,"durationMs":2.73,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:11:43.213Z","level":"warn","message":"Token akses tidak disediakan","context":"errorHandler","requestId":"652c19f3-5f54-4aed-9443-470a7bfe6ab8","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/pengguna","method":"GET"}
{"timestamp":"2026-12-20T15:11:43.217Z","level":"info","message":"HTTP request completed","context":"http","requestId":"652c19f3-5f54-4aed-9443-470a7bfe6ab8","method":"GET","path":"/protected/pengguna","statusCode":401,"durationMs":4.12,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:12:06.371Z","level":"warn","message":"Token akses tidak disediakan","context":"errorHandler","requestId":"83fee35a-9e88-4def-9766-fd45bc3c17ec","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/pengguna","method":"GET"}
{"timestamp":"2026-12-20T15:12:06.372Z","level":"info","message":"HTTP request completed","context":"http","requestId":"83fee35a-9e88-4def-9766-fd45bc3c17ec","method":"GET","path":"/protected/pengguna","statusCode":401,"durationMs":1.69,"ip":"::1","userAgent":"Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:13:44.542Z","level":"info","message":"HTTP request completed","context":"http","requestId":"d86f2b87-2bf2-4a5a-9f21-639ecc28212a","method":"POST","path":"/auth/login","statusCode":200,"durationMs":159.31,"ip":"::1","userAgent":"Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133"}
{"timestamp":"2026-12-20T15:13:54.377Z","level":"warn","message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini","context":"errorHandler","requestId":"58fa26c1-ab1c-4a29-8f41-9debe7564080","code":"FORBIDDEN","statusCode":403,"path":"/protected/pengguna","method":"GET"}
{"timestamp":"2026-12-20T15:13:54.379Z","level":"info","message":"HTTP request completed","context":"http","requestId":"58fa26c1-ab1c-4a29-8f41-9debe7564080","method":"GET","path":"/protected/pengguna","statusCode":403,"durationMs":4.9,"ip":"::1","userAgent":"curl/8.13.0","userId":"2"}
prisma:query SELECT 1
prisma:query SELECT `main`.`Laboratorium`.`id`, `main`.`Laboratorium`.`nama`, `main`.`Laboratorium`.`kapasitas`, `main`.`Laboratorium`.`lokasi`, `main`.`Laboratorium`.`status`, `main`.`Laboratorium`.`createdAt`, `main`.`Laboratorium`.`updatedAt` FROM `main`.`Laboratorium` WHERE (`main`.`Laboratorium`.`id` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:15:11.871Z","level":"warn","message":"Laboratorium dengan id 10 tidak ditemukan","context":"errorHandler","requestId":"08fe9852-4f5b-4995-9c5e-d3c09701b864","code":"NOT_FOUND","statusCode":404,"path":"/api/laboratorium/10","method":"GET"}
{"timestamp":"2026-12-20T15:15:11.872Z","level":"info","message":"HTTP request completed","context":"http","requestId":"08fe9852-4f5b-4995-9c5e-d3c09701b864","method":"GET","path":"/api/laboratorium/10","statusCode":404,"durationMs":10.56,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-20T15:15:35.626Z","level":"warn","message":"Route GET /route-tidak-ada tidak ditemukan","context":"errorHandler","requestId":"b806ed92-0827-4565-880f-e3fa03836e5c","code":"NOT_FOUND","statusCode":404,"path":"/route-tidak-ada","method":"GET"}
{"timestamp":"2026-12-20T15:15:35.627Z","level":"info","message":"HTTP request completed","context":"http","requestId":"b806ed92-0827-4565-880f-e3fa03836e5c","method":"GET","path":"/route-tidak-ada","statusCode":404,"durationMs":1.81,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-20T15:16:47.657Z","level":"warn","message":"Email sudah terdaftar","context":"errorHandler","requestId":"4817c570-fea1-4bd7-93c8-f6c810be9847","code":"CONFLICT","statusCode":409,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-20T15:16:47.659Z","level":"info","message":"HTTP request completed","context":"http","requestId":"4817c570-fea1-4bd7-93c8-f6c810be9847","method":"POST","path":"/auth/register","statusCode":409,"durationMs":11.79,"ip":"::1","userAgent":"curl/8.13.0"}