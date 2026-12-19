# Prak Backend Pertemuan 12 — Express + Error Handling Terpusat

Proyek ini mendemonstrasikan aplikasi Express dengan error handling terpusat,
middleware keamanan (helmet + CORS), logging terstruktur, validasi environment,
serta integrasi Prisma + SQLite. Disertai penyelesaian Latihan Individu 17.


## Cara Menjalankan
### Install dependency
    npm install

### Konfigurasi Environment Variable
    cp .env.example .env

### Setup Database (Prisma)
```bash
# 1. Generate Prisma Client berdasarkan schema
npx prisma generate

# 2. Jalankan migrasi untuk membuat tabel di database SQLite
npx prisma migrate dev --name init
```

### Jalankan server
    npm start

Server berjalan di http://localhost:3012               |

## Endpoint

| Method | Path                 | Keterangan                              |
|--------|----------------------|-----------------------------------------|
| GET    | /health              | Cek status server                       |
| GET    | /api/buku            | Daftar buku (filter judul, minStok)     |
| GET    | /api/buku/:id        | Detail buku; 404 NOT_FOUND jika tak ada |
| POST   | /api/buku            | Buat buku baru (201)                    |
| GET    | /contoh/forbidden    | Uji AppError FORBIDDEN (403)            |
| POST   | /contoh/login        | Uji redaksi password di log             |

## Latihan Individu 17 — Jawaban Ringkas

1. Endpoint GET /api/buku/:id memakai AppError NOT_FOUND lewat handlerGetBukuById() di controller. Uji GET /api/buku/999 -> HTTP 404 dengan body:
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Buku dengan ID 999 tidak ditemukan" } }

2. Kode error baru FORBIDDEN ditambahkan di error-codes.ts melalui createForbiddenError(), dan dipetakan pada error-handler.ts (HTTP 403).

3. Dengan LOG_LEVEL=warn, log level info dan debug hilang. Secara spesifik log akses "HTTP Request" (logger.info) tidak muncul. Dengan LOG_LEVEL=debug, seluruh log muncul kembali.

4. Field password disensor menjadi "[REDACTED]" melalui fungsi redact() di logger.ts. Uji dengan POST request yang membawa password, lalu lihat bagian payload pada log catatAkses.

5. uncaughtException sebaiknya menghentikan proses karena state aplikasi tidak bisa dijamin aman; process manager (PM2/Docker) akan me-restart bersih. unhandledRejection tidak selalu fatal, cukup dicatat lalu lanjut (atau lakukan graceful shutdown).

6. Contoh env salah: PORT=abc. Saat proses dimulai, muncul pesan dari env.ts:
[FATAL] PORT tidak valid: "abc". Harus berupa angka positif.


## Cara Menguji di CMD

### Uji No.1 — NOT_FOUND
    curl.exe -i http://localhost:3012/api/buku/999

### Uji No.2 — FORBIDDEN
    curl.exe -i http://localhost:3012/contoh/forbidden

### Uji No.3 — LOG_LEVEL
    curl.exe http://localhost:3012/health

### Uji No.4 — Redaksi password
    curl.exe -i -X POST http://localhost:3012/contoh/login -H "Content-Type: application/json" -d "{\"username\":\"budi\",\"password\":\"rahasia123\"}"

### Uji No.5 — uncaughtException vs unhandledRejection
Sudah diterapkan di server.ts:
- uncaughtException -> logger.error + process.exit(1)
- unhandledRejection -> logger.warn, proses lanjut

### Uji No.6 — Env salah
Ubah .env menjadi PORT=abc, lalu:
    npm run dev
Ekspektasi proses berhenti dengan pesan:
"PORT harus berupa angka yang valid. Proses dihentikan."
Kembalikan ke PORT=3012 setelah uji.

## BUKTI PENGUJIAN
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan12\latihan> npm start
npm notice run prak-backend-pertemuan-12@1.0.0 start
npm notice run node --experimental-strip-types server.ts
{"waktu":"2026-12-13T13:27:15.070Z","level":"info","pesan":"server berjalan","konteks":{"port":3012,"env":"development","logLevel":"info"}}
{"waktu":"2026-12-13T13:27:33.808Z","level":"warn","pesan":"app error","konteks":{"requestId":"7ccda864-44c5-45f3-a91d-31fbd6722d5a","kode":"NOT_FOUND","status":404,"pesan":"Buku dengan id 999 tidak ditemukan"}}
{"waktu":"2026-12-13T13:27:33.820Z","level":"info","pesan":"request selesai","konteks":{"requestId":"7ccda864-44c5-45f3-a91d-31fbd6722d5a","method":"GET","path":"/api/buku/999","status":404,"durasiMs":308.41}}
{"waktu":"2026-12-13T13:27:59.177Z","level":"warn","pesan":"app error","konteks":{"requestId":"55fd86b3-e314-47dc-be1c-69a37a142b9a","kode":"FORBIDDEN","status":403,"pesan":"Anda tidak memiliki akses ke resource ini."}}
{"waktu":"2026-12-13T13:27:59.179Z","level":"info","pesan":"request selesai","konteks":{"requestId":"55fd86b3-e314-47dc-be1c-69a37a142b9a","method":"GET","path":"/contoh/forbidden","status":403,"durasiMs":3.58}}
{"waktu":"2026-12-13T13:28:22.574Z","level":"info","pesan":"request selesai","konteks":{"requestId":"fd4be99f-41f1-4887-9a03-7cd6c039ce09","method":"GET","path":"/health","status":200,"durasiMs":1.45}}
{"waktu":"2026-12-13T13:28:30.684Z","level":"info","pesan":"payload login diterima","konteks":{"body":{"username":"budi","password":"[REDACTED]"}}}
{"waktu":"2026-12-13T13:28:30.686Z","level":"info","pesan":"request selesai","konteks":{"requestId":"5caddf1f-6a54-43e4-b22b-27b0dc8062ac","method":"POST","path":"/contoh/login","status":200,"durasiMs":58.48}}


# Uji No.1 — NOT_FOUND
    curl.exe -i http://localhost:3012/api/buku/999

response:
```json
HTTP/1.1 404 Not Found
X-Request-Id: 7ccda864-44c5-45f3-a91d-31fbd6722d5a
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
Content-Type: application/json; charset=utf-8
Content-Length: 144
ETag: W/"90-MQ7QKccH1t9OOCsPyz15eibPAL0"
Date: Sun, 13 Dec 2026 13:27:33 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"error":{"code":"NOT_FOUND","message":"Buku dengan id 999 tidak ditemukan","requestId":"7ccda864-44c5-45f3-a91d-31fbd6722d5a"}}
```

# Uji No.2 — FORBIDDEN
    curl.exe -i http://localhost:3012/contoh/forbidden

response:
```json
HTTP/1.1 403 Forbidden
X-Request-Id: 55fd86b3-e314-47dc-be1c-69a37a142b9a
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
Content-Type: application/json; charset=utf-8
Content-Length: 152
ETag: W/"98-i2pwsTKT06LoaUzqa/N+MCkmfNM"
Date: Sun, 13 Dec 2026 13:27:59 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"error":{"code":"FORBIDDEN","message":"Anda tidak memiliki akses ke resource ini.","requestId":"55fd86b3-e314-47dc-be1c-69a37a142b9a"}}
```

# Uji No.3 — LOG_LEVEL
    curl.exe http://localhost:3012/health

response:
```json
{"success":true,"data":{"status":"up"}}
```

# Uji No.4 — Redaksi password
    curl.exe --% -i -X POST http://localhost:3012/contoh/login -H "Content-Type: application/json" -d "{\"username\":\"budi\",\"password\":\"rahasia123\"}"

response:
```json
HTTP/1.1 200 OK
X-Request-Id: 5caddf1f-6a54-43e4-b22b-27b0dc8062ac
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
Content-Type: application/json; charset=utf-8
Content-Length: 50
ETag: W/"32-sChxx7cwVT9rsiw34A0R0uZi6Lk"
Date: Sun, 13 Dec 2026 13:28:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"data":{"pesan":"login diterima"}}
```