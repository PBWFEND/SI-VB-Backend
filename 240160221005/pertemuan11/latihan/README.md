# Prak Backend Pertemuan 11 - Secure API

Project ini mendemonstrasikan pembuatan REST API menggunakan Express.js, Prisma ORM (SQLite), dan penerapan lapisan keamanan (Helmet, CORS, Rate Limiting, Validasi Input).


## Prasyarat
- Node.js >= 22.12.0
- npm

## Instalasi & Menjalankan
npm install
cp .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm start

tambahan:
npm install-scripts approve better-sqlite3 @prisma/engines prisma
npm rebuild better-sqlite3

hasilnya:
npm notice run prak-backend-pertemuan-11@1.0.0 start
npm notice run node --experimental-strip-types server.ts
Secure API berjalan di http://localhost:3011

## Endpoint API

| Method | Endpoint    | Deskripsi                                      |
|--------|-------------|------------------------------------------------|
| GET    | /health     | Cek status server                              |
| GET    | /api/buku   | Daftar buku (bisa filter ?judul= & ?minStok=)  |
| POST   | /api/buku   | Tambah buku baru                               |


## BUKTI PENGUJIAN
# 1. Health Check (Cek Status Server)
Memastikan server berjalan dengan baik.

```bash
curl.exe -i http://localhost:3011/health
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: e32c0e66-f7ed-448d-9775-91996ca3c883
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 20;w=15
RateLimit: limit=20, remaining=19, reset=15
Content-Type: application/json; charset=utf-8
Content-Length: 39
ETag: W/"27-dE3pEt0jfQVEnGSsNyLOFGVk2rA"
Date: Sat, 05 Dec 2026 16:13:14 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"data":{"status":"up"}}
```

# 2. Create Buku Baru
```bash
 curl.exe --% -i -X POST http://localhost:3011/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Belajar Node.js\",\"penulis\":\"Krating\",\"stok\":5}"
```
response:
```json
HTTP/1.1 201 Created
X-Request-Id: 139c6d20-5e43-4be2-9a64-f17dde03c3e1
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 20;w=15
RateLimit: limit=20, remaining=19, reset=15
Content-Type: application/json; charset=utf-8
Content-Length: 150
ETag: W/"96-dZUgKTTSC/CLsht/PtNMlrCWNcw"
Date: Sat, 05 Dec 2026 16:18:02 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Buku dibuat",
  "data": {
    "id": 1,
    "judul": "Belajar Node.js",
    "penulis": "Krating",
    "stok": 5,
    "createdAt": "2026-12-05T16:18:02.039Z"
  }
}
```

# 3. Get List Buku
```bash
curl.exe -i http://localhost:3011/api/buku
```
response:
```json
HTTP/1.1 200 OK
X-Request-Id: 69e3c7ca-18f3-436b-a19d-1862edcfd7e4
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Vary: Origin
RateLimit-Policy: 20;w=15
RateLimit: limit=20, remaining=19, reset=15
Content-Type: application/json; charset=utf-8
Content-Length: 152
ETag: W/"98-k7nBZvrQSF9e15hmX/dJqwImOi4"
Date: Sat, 05 Dec 2026 16:19:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "success": true,
  "message": "Daftar buku",
  "data": [
    {
      "id": 1,
      "judul": "Belajar Node.js",
      "penulis": "Krating",
      "stok": 5,
      "createdAt": "2026-12-05T16:18:02.039Z"
    }
  ]
}
```

### JAWABAN TEORI
# Mengapa Helmet tidak dapat mencegah SQL Injection?
Helmet adalah middleware yang tugasnya mengatur HTTP Response Headers (seperti Content-Security-Policy, X-Frame-Options, Strict-Transport-Security). Helmet dirancang untuk mencegah serangan pada sisi browser/client, seperti XSS (Cross-Site Scripting) dan Clickjacking.

SQL Injection adalah kerentanan pada Database Layer yang terjadi ketika input dari user digabungkan langsung ke dalam string query SQL. Helmet tidak mem-parsing, memfilter, atau men-sanitasi isi dari request.body, query string, atau URL parameters. Karena Helmet tidak menyentuh payload data yang masuk, ia sama sekali tidak bisa mencegah payload SQL (' OR 1=1 --) sampai ke database. Mitigasi yang tepat untuk SQLi adalah Prepared Statements / Parameterized Queries (yang secara otomatis dilakukan oleh Prisma ORM).

# Skenario yang Tidak Dapat Diselesaikan oleh Filter Input & Mitigasinya
Skenario: Mass Assignment (Eskalasi Hak Akses)
Bayangkan pada endpoint POST /api/register, Anda memiliki filter input yang sangat ketat yang memblokir karakter aneh seperti <script> atau ' OR 1=1.
Penyerang mengirimkan body request yang formatnya 100% valid (hanya string biasa):

```json
{
  "nama": "Penyerang",
  "email": "attacker@mail.com",
  "password": "Password123",
  "role": "admin" 
}
```
Filter input tidak akan memblokir ini karena tidak ada karakter berbahaya. Jika controller Anda melakukan prisma.user.create({ data: req.body }) secara langsung, penyerang berhasil mendaftar sebagai admin. Ini bukan masalah karakter berbahaya, melainkan masalah logika bisnis.