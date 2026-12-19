# Mini Project UTS — REST API Laboratorium

Backend REST API dengan pola berlapis: **route → validator → controller → service → Prisma**, dilengkapi **Auth JWT**, **RBAC**, **Security Layer**, dan **Operational Resilience Layer**.

- Database: SQLite (Prisma)
- Runtime: TypeScript / Node.js 18+
- Port default: `3008`


### Status Code
- `200` GET/PUT/PATCH/Login
- `201` POST create/register
- `204` DELETE (tanpa body)
- `400` validasi gagal/format JSON tidak valid
- `401` tanpa token/token invalid/password salah
- `403` role tidak diizinkan
- `404` resource/route tidak ditemukan
- `409` konflik (email duplikat)
- `429` rate limit
- `500` error internal (detail disembunyikan)
- `503` database tidak tersedia

---

## Prasyarat

- Node.js 18+
- npm 9+

---

## Menjalankan

```bash
npm install
cp .env.example .env
# Edit .env -> isi JWT_SECRET (min 32 karakter) & konfigurasi lain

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

Semua variabel divalidasi saat startup oleh `src/config/env.ts`. Jika ada yang tidak valid, proses langsung berhenti dengan pesan `[ENV VALIDATION ERROR]`.

Generate secret aman:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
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

## Contoh Pengujian

### 1. Login Dosen (200 + token)
```bash
curl.exe -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}'
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: de8a853e-df29-4f96-b19d-a6189ab11509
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
Content-Length: 421
ETag: W/"1a5-x4pyOaY+zSLHY2d72zd8x7oNG28"
Date: Sat, 19 Dec 2026 12:09:48 GMT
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
      "createdAt": "2026-12-19T11:24:09.625Z",
      "updatedAt": "2026-12-19T11:24:09.625Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTc2ODIxODgsImV4cCI6MTc5NzY4MzA4OH0.uv9f0M5tC4IiX-aiQxoeX24tQkN9Fkv5zTInhdPq1wY"
  }
}
```
Simpan token:
```bash
"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTc2ODIxODgsImV4cCI6MTc5NzY4MzA4OH0.uv9f0M5tC4IiX-aiQxoeX24tQkN9Fkv5zTInhdPq1wY"
```

### 2. Register dengan field role (400)
```bash
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"baru@kampus.ac.id","password":"password123","role":"DOSEN"}'
```
response:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: ca19a10b-c9b0-45ac-b05b-a7eb67056d54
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
RateLimit-Reset: 792
Content-Type: application/json; charset=utf-8
Content-Length: 143
ETag: W/"8f-F2U5h6MxzyOFZwdjTQjv1E37DZo"
Date: Sat, 19 Dec 2026 12:11:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Validasi input gagal","errors":[{"field":"role","message":"field tidak dikenali: role"}]}
```

### 3. Login password salah (401)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"dosen@kampus.ac.id\",\"password\":\"salah\"}"
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Request-Id: 63ff718d-1213-4bea-b845-812ad6b9c4dd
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
RateLimit-Reset: 469
Content-Type: application/json; charset=utf-8
Content-Length: 77
ETag: W/"4d-3qH8O8GcsFnclybchLI4U2syjzw"
Date: Sat, 19 Dec 2026 12:17:00 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"UNAUTHORIZED","message":"Email atau password salah"}
```


### 4. Register email sama (409)
```bash
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"dosen@kampus.ac.id","password":"password123"}'
```
response:
```json
HTTP/1.1 409 Conflict
X-Request-Id: e34c27eb-f3ef-4c8c-b273-32b526e15aae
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
RateLimit-Remaining: 1
RateLimit-Reset: 383
Content-Type: application/json; charset=utf-8
Content-Length: 132
ETag: W/"84-c7S+q19zXkbxLW+zqGg7dcdT/G8"
Date: Sat, 19 Dec 2026 12:18:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"CONFLICT","message":"Email sudah terdaftar","errors":[{"field":"email","message":"email sudah digunakan"}]}
```

### 5. Register email tidak valid (400)
```bash
curl.exe -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"bukan-email","password":"password123"}'
```
response:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: 55c609ea-17f5-4bbd-a1a5-62a4a3d039aa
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
RateLimit-Remaining: 0
RateLimit-Reset: 335
Content-Type: application/json; charset=utf-8
Content-Length: 142
ETag: W/"8e-qsxGKtLwQiWlknWA2ECnEq/BKF0"
Date: Sat, 19 Dec 2026 12:19:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Validasi input gagal","errors":[{"field":"email","message":"format email tidak valid"}]}
```

### 6. `/protected/me` dengan token dosen (200)
```bash
curl.exe -i http://localhost:3008/protected/me \
  -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: e495f449-bdb1-47e7-8ad5-e7cadc3ef255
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
RateLimit-Reset: 234
Content-Type: application/json; charset=utf-8
Content-Length: 176
ETag: W/"b0-m804IPQLPEQjLP7aTpi0v4W8vnE"
Date: Sat, 19 Dec 2026 12:20:55 GMT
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
    "createdAt": "2026-12-19T11:24:09.625Z"
  }
}
```

### 7. `/protected/me` tanpa token (401)
```bash
curl.exe -i http://localhost:3008/protected/me
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Request-Id: 4c88d9cc-daf4-427c-b977-aa86b9146e1f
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
RateLimit-Reset: 206
Content-Type: application/json; charset=utf-8
Content-Length: 80
ETag: W/"50-mzpjEZjuC0G53XH67dsBAx6/0uM"
Date: Sat, 19 Dec 2026 12:21:22 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"UNAUTHORIZED","message":"Token akses tidak disediakan"}
```

### 8. `/protected/me` token diubah satu karakter (401)
```bash
curl.exe -i http://localhost:3008/protected/me -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJkb3NlbkBrYW1wdXMuYWMuaWQiLCJyb2xlIjoiRE9TRU4iLCJpYXQiOjE3OTc2ODIxODgsImV4cCI6MTc5NzY4MzA4OH0.uv9f0M5tC4IiX-aiQxoeX24tQkN9Fkv5zTInhdPq1wX"
```
response:
```json
HTTP/1.1 401 Unauthorized
X-Request-Id: 2bb4d317-9dd7-47b8-ae6e-f77338b33420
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
RateLimit-Remaining: 92
RateLimit-Reset: 150
Content-Type: application/json; charset=utf-8
Content-Length: 86
ETag: W/"56-4S0QKZ7EW9uQdAUea05T0bnKw7g"
Date: Sat, 19 Dec 2026 12:22:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"UNAUTHORIZED","message":"Token tidak valid atau kedaluwarsa"}
```

### 9. `/protected/pengguna` dengan token dosen (200)
```bash
curl.exe -i http://localhost:3008/protected/pengguna -H "Authorization: Bearer $TOKEN_DOSEN"
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: ca39fd6d-9f65-4f7f-ae5a-6e5f6e4fe726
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
RateLimit-Reset: 70
Content-Type: application/json; charset=utf-8
Content-Length: 310
ETag: W/"136-Yp+NSJ5IcnkXaM1P5sYnVbxbNnI"
Date: Sat, 19 Dec 2026 12:23:38 GMT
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
      "createdAt": "2026-12-19T11:24:09.625Z"
    },
    {
      "id": 2,
      "email": "mhs@kampus.ac.id",
      "name": "Mhs Cinta",
      "role": "MAHASISWA",
      "createdAt": "2026-12-19T11:24:09.625Z"
    }
  ]
}
```

### 10. `/protected/pengguna` dengan token mahasiswa (403)
```bash
curl.exe --% -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"mhs@kampus.ac.id\",\"password\":\"password123\"}"
```

simpan token:
```bash
token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyIiwiZW1haWwiOiJtaHNAa2FtcHVzLmFjLmlkIiwicm9sZSI6Ik1BSEFTSVNXQSIsImlhdCI6MTc5NzY4MzEzNSwiZXhwIjoxNzk3Njg0MDM1fQ.XGvSlpvpozdyJsV2l4P3K02IU3OHaM1arCM--purJQo"
```

curl -i http://localhost:3008/protected/pengguna \
  -H "Authorization: Bearer $TOKEN_MHS"

response:
```json
HTTP/1.1 403 Forbidden
X-Request-Id: 2002cfb9-55d1-414e-9919-0b155bbb1716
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
RateLimit-Remaining: 96
RateLimit-Reset: 711
Content-Type: application/json; charset=utf-8
Content-Length: 117
ETag: W/"75-U82phzsAhallFX3MlJL1AiglktE"
Date: Sat, 19 Dec 2026 12:28:44 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"FORBIDDEN","message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini"}
```

### 11. X-Request-Id & durasi request
Semua response menyertakan header `X-Request-Id`. Log JSON di terminal menampilkan `requestId` dan `durationMs`.

```bash
curl.exe -i -H "X-Request-Id: test-123" http://localhost:3008/health
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: test-123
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
RateLimit-Remaining: 95
RateLimit-Reset: 674
Content-Type: application/json; charset=utf-8
Content-Length: 91
ETag: W/"5b-zup1yEMl+VU+g7r6+JAj1onxh24"
Date: Sat, 19 Dec 2026 12:29:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"status":"ok","uptime":1262.6799852,"timestamp":"2026-12-19T12:29:21.431Z"}
```

### BUKTI PENGUJIAN
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan12\mini_project> npm start 
npm notice run mini-project@1.0.0 start
npm notice run tsx server.ts
{"timestamp":"2026-12-19T12:08:22.273Z","level":"info","message":"Server started","context":"server","port":3008,"nodeEnv":"development"}
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:09:48.660Z","level":"info","message":"HTTP request completed","context":"http","requestId":"de8a853e-df29-4f96-b19d-a6189ab11509","method":"POST","path":"/auth/login","statusCode":200,"durationMs":242.08,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-19T12:11:36.764Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"ca19a10b-c9b0-45ac-b05b-a7eb67056d54","code":"VALIDATION_ERROR","statusCode":400,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-19T12:11:36.766Z","level":"info","message":"HTTP request completed","context":"http","requestId":"ca19a10b-c9b0-45ac-b05b-a7eb67056d54","method":"POST","path":"/auth/register","statusCode":400,"durationMs":5.89,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:17:00.517Z","level":"warn","message":"Email atau password salah","context":"errorHandler","requestId":"63ff718d-1213-4bea-b845-812ad6b9c4dd","code":"UNAUTHORIZED","statusCode":401,"path":"/auth/login","method":"POST"}
{"timestamp":"2026-12-19T12:17:00.519Z","level":"info","message":"HTTP request completed","context":"http","requestId":"63ff718d-1213-4bea-b845-812ad6b9c4dd","method":"POST","path":"/auth/login","statusCode":401,"durationMs":298.5,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-19T12:18:07.109Z","level":"warn","message":"Invalid JSON payload","context":"errorHandler","requestId":"0565a80d-bdcd-4640-a7b9-8b006933aa05","path":"/auth/register"}
{"timestamp":"2026-12-19T12:18:07.110Z","level":"info","message":"HTTP request completed","context":"http","requestId":"0565a80d-bdcd-4640-a7b9-8b006933aa05","method":"POST","path":"/auth/register","statusCode":400,"durationMs":18.33,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:18:25.604Z","level":"warn","message":"Email sudah terdaftar","context":"errorHandler","requestId":"e34c27eb-f3ef-4c8c-b273-32b526e15aae","code":"CONFLICT","statusCode":409,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-19T12:18:25.607Z","level":"info","message":"HTTP request completed","context":"http","requestId":"e34c27eb-f3ef-4c8c-b273-32b526e15aae","method":"POST","path":"/auth/register","statusCode":409,"durationMs":10.41,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-19T12:19:14.373Z","level":"warn","message":"Validasi input gagal","context":"errorHandler","requestId":"55c609ea-17f5-4bbd-a1a5-62a4a3d039aa","code":"VALIDATION_ERROR","statusCode":400,"path":"/auth/register","method":"POST"}
{"timestamp":"2026-12-19T12:19:14.375Z","level":"info","message":"HTTP request completed","context":"http","requestId":"55c609ea-17f5-4bbd-a1a5-62a4a3d039aa","method":"POST","path":"/auth/register","statusCode":400,"durationMs":3.84,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt` FROM `main`.`User` WHERE (`main`.`User`.`id` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:20:55.339Z","level":"info","message":"HTTP request completed","context":"http","requestId":"e495f449-bdb1-47e7-8ad5-e7cadc3ef255","method":"GET","path":"/protected/me","statusCode":200,"durationMs":42.92,"ip":"::1","userAgent":"curl/8.13.0","userId":"1"}
{"timestamp":"2026-12-19T12:21:22.618Z","level":"warn","message":"Token akses tidak disediakan","context":"errorHandler","requestId":"4c88d9cc-daf4-427c-b977-aa86b9146e1f","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/me","method":"GET"}
{"timestamp":"2026-12-19T12:21:22.620Z","level":"info","message":"HTTP request completed","context":"http","requestId":"4c88d9cc-daf4-427c-b977-aa86b9146e1f","method":"GET","path":"/protected/me","statusCode":401,"durationMs":3.01,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-19T12:22:18.650Z","level":"warn","message":"Token tidak valid atau kedaluwarsa","context":"errorHandler","requestId":"2bb4d317-9dd7-47b8-ae6e-f77338b33420","code":"UNAUTHORIZED","statusCode":401,"path":"/protected/me","method":"GET"}
{"timestamp":"2026-12-19T12:22:18.653Z","level":"info","message":"HTTP request completed","context":"http","requestId":"2bb4d317-9dd7-47b8-ae6e-f77338b33420","method":"GET","path":"/protected/me","statusCode":401,"durationMs":6.85,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt` FROM `main`.`User` WHERE 1=1 LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:23:38.599Z","level":"info","message":"HTTP request completed","context":"http","requestId":"ca39fd6d-9f65-4f7f-ae5a-6e5f6e4fe726","method":"GET","path":"/protected/pengguna","statusCode":200,"durationMs":14.07,"ip":"::1","userAgent":"curl/8.13.0","userId":"1"}
{"timestamp":"2026-12-19T12:24:25.761Z","level":"warn","message":"Terlalu banyak percobaan autentikasi. Silakan coba lagi setelah 15 menit.","context":"errorHandler","requestId":"7209eab8-e4ad-45cf-9716-9b452d71008f","code":"RATE_LIMITED","statusCode":429,"path":"/auth/login","method":"POST"}
{"timestamp":"2026-12-19T12:24:25.763Z","level":"info","message":"HTTP request completed","context":"http","requestId":"7209eab8-e4ad-45cf-9716-9b452d71008f","method":"POST","path":"/auth/login","statusCode":429,"durationMs":4.25,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:25:35.540Z","level":"info","message":"HTTP request completed","context":"http","requestId":"7b6f594d-b822-4d69-b4b0-aa183716f921","method":"POST","path":"/auth/login","statusCode":200,"durationMs":181.05,"ip":"::1","userAgent":"curl/8.13.0"}
prisma:query SELECT 1
prisma:query SELECT `main`.`User`.`id`, `main`.`User`.`email`, `main`.`User`.`password`, `main`.`User`.`name`, `main`.`User`.`role`, `main`.`User`.`createdAt`, `main`.`User`.`updatedAt` FROM `main`.`User` WHERE (`main`.`User`.`email` = ? AND 1=1) LIMIT ? OFFSET ?
{"timestamp":"2026-12-19T12:26:25.503Z","level":"info","message":"HTTP request completed","context":"http","requestId":"e367e51d-9251-4e1f-ba9e-a580550878d8","method":"POST","path":"/auth/login","statusCode":200,"durationMs":151.7,"ip":"::1","userAgent":"Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133"}
{"timestamp":"2026-12-19T12:26:40.508Z","level":"warn","message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini","context":"errorHandler","requestId":"a28065c4-69c3-4c2a-b413-f181de502334","code":"FORBIDDEN","statusCode":403,"path":"/protected/pengguna","method":"GET"}
{"timestamp":"2026-12-19T12:26:40.511Z","level":"info","message":"HTTP request completed","context":"http","requestId":"a28065c4-69c3-4c2a-b413-f181de502334","method":"GET","path":"/protected/pengguna","statusCode":403,"durationMs":5.06,"ip":"::1","userAgent":"curl/8.13.0","userId":"2"}
{"timestamp":"2026-12-19T12:28:44.673Z","level":"warn","message":"Akses ditolak: Anda tidak memiliki izin untuk mengakses resource ini","context":"errorHandler","requestId":"2002cfb9-55d1-414e-9919-0b155bbb1716","code":"FORBIDDEN","statusCode":403,"path":"/protected/pengguna","method":"GET"}
{"timestamp":"2026-12-19T12:28:44.677Z","level":"info","message":"HTTP request completed","context":"http","requestId":"2002cfb9-55d1-414e-9919-0b155bbb1716","method":"GET","path":"/protected/pengguna","statusCode":403,"durationMs":5.61,"ip":"::1","userAgent":"curl/8.13.0","userId":"2"}
{"timestamp":"2026-12-19T12:29:21.433Z","level":"info","message":"HTTP request completed","context":"http","requestId":"test-123","method":"GET","path":"/health","statusCode":200,"durationMs":4.18,"ip":"::1","userAgent":"curl/8.13.0"}
{"timestamp":"2026-12-19T12:29:55.324Z","level":"info","message":"Shutdown signal received","context":"server","signal":"SIGINT"}
{"timestamp":"2026-12-19T12:29:55.330Z","level":"info","message":"HTTP server closed","context":"server"}
{"timestamp":"2026-12-19T12:29:55.385Z","level":"info","message":"Prisma disconnected","context":"server"}
{"timestamp":"2026-12-19T12:29:55.385Z","level":"info","message":"Shutdown complete","context":"server"}