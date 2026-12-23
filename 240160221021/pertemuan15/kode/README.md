# UTS Mini Project - REST API Peralatan Laboratorium

Nama dan NIM: Lintang Azzahra Govarana (240160221021)

REST API Express.js untuk mengelola peralatan laboratorium, terintegrasi dengan SQLite melalui Prisma ORM. Kode dipisah menjadi lapisan route, controller, dan service.

## Prasyarat

- Node.js versi 22.12 atau lebih baru
- npm

## Menyiapkan dan menjalankan

```
npm install
copy .env.example .env
npx prisma migrate dev --name init
npx prisma generate
npm run build
npm start
```

Di macOS atau Linux, ganti `copy` dengan `cp`. Server berjalan di `http://localhost:3008`.

## Struktur dan alur lapisan

```
Request -> app.ts (middleware) -> routes -> controller -> service -> Prisma -> SQLite
```

| Lapisan | File | Tugas | Tidak boleh |
|:--|:--|:--|:--|
| App | app.ts | Middleware JSON dan logger, router, handler 404, error handler | Menulis validasi atau query |
| Route | src/routes/peralatan.routes.ts | Mengelompokkan endpoint | Memvalidasi atau menyentuh Prisma |
| Controller | src/controller/peralatan.controller.ts | Validasi input, kode status, bentuk response | Menulis query database |
| Service | src/service/peralatan.service.ts | Operasi Prisma Client | Mengetahui kode status HTTP |

Validasi ada di controller (bukan service) supaya kesalahan input dijawab 400, berbeda dari kesalahan server yang 500.

## Skema database

| Field | Tipe | Wajib | Aturan |
|:--|:--|:--|:--|
| id | Int | otomatis | primary key, autoincrement |
| nama | String | ya | tidak kosong, maksimal 100 karakter |
| kode | String | ya | unik, 3 sampai 20 karakter (huruf, angka, tanda hubung), disimpan huruf besar |
| kondisi | String | ya | salah satu dari: baik, rusak, perbaikan |
| jumlah | Int | tidak | default 1, bilangan bulat 1 sampai 10000 |

## Endpoint

Format response: sukses `{ success, message, data }`, error `{ success: false, message, details? }`.

| Method | Endpoint | Fungsi | Status |
|:--|:--|:--|:--|
| GET | /health | Pemeriksaan server | 200 |
| GET | /peralatan | Daftar peralatan, filter ?kondisi= | 200 / 400 |
| GET | /peralatan/:id | Detail satu peralatan | 200 / 400 / 404 |
| POST | /peralatan | Menambah peralatan | 201 / 400 / 409 |
| PATCH | /peralatan/:id | Mengubah sebagian data | 200 / 400 / 404 / 409 |
| DELETE | /peralatan/:id | Menghapus peralatan | 204 / 400 / 404 |

Arti status: 201 untuk resource baru, 204 untuk berhasil tanpa body, 400 untuk input tidak valid, 404 untuk id tidak ada, 409 untuk kode yang sudah dipakai, 500 untuk kesalahan server.

## Contoh request (curl)

macOS, Linux, atau Git Bash:

```
curl -i http://localhost:3008/health
curl -i http://localhost:3008/peralatan
curl -i "http://localhost:3008/peralatan?kondisi=baik"
curl -i http://localhost:3008/peralatan/1
curl -i http://localhost:3008/peralatan/999999

curl -i -X POST http://localhost:3008/peralatan \
  -H "Content-Type: application/json" \
  -d '{"nama":"Mikroskop Binokuler","kode":"LAB-001","kondisi":"baik","jumlah":5}'

curl -i -X PATCH http://localhost:3008/peralatan/1 \
  -H "Content-Type: application/json" \
  -d '{"kondisi":"perbaikan"}'

curl -i -X POST http://localhost:3008/peralatan \
  -H "Content-Type: application/json" \
  -d '{"nama":"","kode":"x","kondisi":"hilang","jumlah":0}'

curl -i -X DELETE http://localhost:3008/peralatan/1
```

Windows PowerShell (pakai `curl.exe`, bukan `curl`). JSON dikirim lewat pipe supaya spasi dan tanda kutip di dalamnya aman:

```
curl.exe -i http://localhost:3008/health
curl.exe -i http://localhost:3008/peralatan
curl.exe -i "http://localhost:3008/peralatan?kondisi=baik"
curl.exe -i http://localhost:3008/peralatan/1
curl.exe -i http://localhost:3008/peralatan/999999
'{"nama":"Mikroskop Binokuler","kode":"LAB-001","kondisi":"baik","jumlah":5}' | curl.exe -i -X POST http://localhost:3008/peralatan -H "Content-Type: application/json" -d "@-"
'{"kondisi":"perbaikan"}' | curl.exe -i -X PATCH http://localhost:3008/peralatan/1 -H "Content-Type: application/json" -d "@-"
'{"nama":"","kode":"x","kondisi":"hilang","jumlah":0}' | curl.exe -i -X POST http://localhost:3008/peralatan -H "Content-Type: application/json" -d "@-"
curl.exe -i -X DELETE http://localhost:3008/peralatan/1
```

## Hasil pengujian

Pengujian dilakukan dengan skrip PowerShell (Invoke-WebRequest) yang mengirim request-request berikut ke server yang sedang berjalan.

| No | Request | Status |
|:--|:--|:--|
| 1 | GET /health | 200 |
| 2 | GET /peralatan (database kosong) | 200 |
| 3 | POST /peralatan data lengkap | 201 |
| 4 | POST /peralatan tanpa jumlah (default 1) | 201 |
| 5 | POST /peralatan data tidak valid | 400 |
| 6 | POST /peralatan dengan kode yang sudah ada | 409 |
| 7 | GET /peralatan | 200 |
| 8 | GET /peralatan?kondisi=baik | 200 |
| 9 | GET /peralatan?kondisi=hilang | 400 |
| 10 | GET /peralatan/1 | 200 |
| 11 | GET /peralatan/99 | 404 |
| 12 | GET /peralatan/abc | 400 |
| 13 | PATCH /peralatan/2 (kondisi dan jumlah) | 200 |
| 14 | PATCH /peralatan/2 (kondisi tidak valid) | 400 |
| 15 | PATCH /peralatan/2 (body kosong) | 400 |
| 16 | PATCH /peralatan/2 (kode milik peralatan lain) | 409 |
| 17 | PATCH /peralatan/99 | 404 |
| 18 | DELETE /peralatan/1 | 204 |
| 19 | GET /peralatan/1 setelah dihapus | 404 |
| 20 | GET /tidak-ada | 404 |
| 21 | POST /peralatan dengan JSON rusak | 400 |

Bukti data permanen: setelah server dimatikan dan dijalankan ulang, GET /peralatan masih menampilkan data yang dibuat sebelumnya.

## Catatan Git

File `.env`, `node_modules`, file `.db`, dan folder `prisma/generated` tidak ikut di-commit. Migration di `prisma/migrations` ikut di-commit supaya database bisa dibuat ulang di komputer lain.

## Authentication (Pertemuan 9)

Project ini ditambah endpoint register dan login. Password tidak pernah disimpan atau dikirim kembali. Yang disimpan hanya hash scrypt dengan salt acak.

### Endpoint

| Method | Endpoint | Fungsi | Status |
|:--|:--|:--|:--|
| POST | /auth/register | Membuat akun | 201 / 400 / 409 |
| POST | /auth/login | Memverifikasi email dan password | 200 / 400 / 401 |

Arti status: 201 akun dibuat, 400 input tidak valid, 401 kredensial tidak sesuai, 409 email sudah terdaftar.

### Model dan penyimpanan password

Tabel `pengguna`: id, nama, email (unik), passwordHash, createdAt.

- Format hash: `scrypt$<salt-hex>$<derivedKey-hex>`. Salt acak 16 byte dibuat per akun, derived key 64 byte.
- Saat login, derived key dihitung ulang dengan salt tersimpan, lalu dibandingkan dengan `timingSafeEqual`.
- Email disimpan huruf kecil. Keunikan dijaga oleh unique constraint database, jadi dua request register bersamaan tidak bisa membuat dua akun dengan email yang sama (hasilnya 409).
- Response hanya berisi id, nama, email, dan createdAt.
- Email tidak terdaftar dan password salah sama-sama dijawab 401 dengan pesan yang sama. Saat email tidak ditemukan, server tetap menghitung hash pembanding supaya waktu respons tidak membedakan keduanya.

### Aturan validasi

| Field | Register | Login |
|:--|:--|:--|
| nama | teks, 1 sampai 100 karakter | tidak dipakai |
| email | teks, format email valid, maksimal 254 karakter | sama dengan register |
| password | teks, 8 sampai 128 karakter | teks, 1 sampai 128 karakter (panjang minimum tidak diperiksa agar password salah tetap dijawab 401) |

### Contoh request (curl)

macOS, Linux, atau Git Bash:

```
curl -i -X POST http://localhost:3008/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Ayu Lestari","email":"ayu@example.test","password":"password-kuat-123"}'

curl -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ayu@example.test","password":"password-kuat-123"}'

curl -i -X POST http://localhost:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ayu@example.test","password":"salah-password"}'
```

Windows PowerShell (pakai `curl.exe`, JSON dikirim lewat pipe):

```
'{"nama":"Ayu Lestari","email":"ayu@example.test","password":"password-kuat-123"}' | curl.exe -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" -d "@-"
'{"email":"ayu@example.test","password":"password-kuat-123"}' | curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "@-"
'{"email":"ayu@example.test","password":"salah-password"}' | curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "@-"
```

### Hasil pengujian authentication

Pengujian dilakukan dengan skrip PowerShell (Invoke-WebRequest) ke server yang sedang berjalan.

| No | Request | Status |
|:--|:--|:--|
| 1 | POST /auth/register data lengkap | 201 |
| 2 | POST /auth/register akun kedua dengan password yang sama | 201 |
| 3 | POST /auth/register email sama (huruf besar) | 409 |
| 4 | POST /auth/register nama kosong, email salah, password pendek | 400 |
| 5 | POST /auth/register password bertipe angka | 400 |
| 6 | POST /auth/register body berupa array | 400 |
| 7 | POST /auth/register JSON rusak | 400 |
| 8 | POST /auth/login kredensial benar | 200 |
| 9 | POST /auth/login email huruf besar | 200 |
| 10 | POST /auth/login password salah | 401 |
| 11 | POST /auth/login email tidak terdaftar | 401 |
| 12 | POST /auth/login tanpa password | 400 |
| 13 | POST /auth/login password pendek yang salah | 401 |
| 14 | GET /peralatan (fitur lama tetap jalan) | 200 |

Bukti hash: kolom `passwordHash` berisi `scrypt$salt$derivedKey`, bukan password asli. Dua akun dengan password yang sama menghasilkan hash yang berbeda karena salt acak.

### Batasan

Kondisi pada Pertemuan 9. JWT dan role ditambahkan pada Pertemuan 10 (lihat di bawah). Belum ada rate limiting, verifikasi email, atau reset password.

## Authorization (Pertemuan 10)

Login menerbitkan access token JWT berisi `sub` dan `role`. Semua endpoint `/peralatan` wajib memakai header `Authorization: Bearer <token>`, termasuk untuk contoh curl peralatan di atas.

| Endpoint | mahasiswa | staf | Tanpa token |
|:--|:--|:--|:--|
| GET /auth/me | 200 | 200 | 401 |
| GET /peralatan dan /peralatan/:id | 200 | 200 | 401 |
| POST /peralatan | 403 | 201 | 401 |
| PATCH /peralatan/:id | 403 | 200 | 401 |
| DELETE /peralatan/:id | 403 | 204 | 401 |

Registrasi publik selalu memberi role `mahasiswa` dan menolak field `role` (400). Role `staf` diberikan secara lokal, lalu login ulang:

    node --experimental-strip-types set-role.ts email@contoh.test staf

### Menjalankan

    npm install
    npx prisma migrate dev
    npx prisma generate
    node buat-secret.mjs
    npm run build
    npm start

`JWT_SECRET` (minimal 32 byte) dan `JWT_EXPIRES_IN` dibaca dari `.env` yang tidak di-commit.

### Pengujian

    node --experimental-strip-types uji-p10.ts

Hasil: 20 dari 20 skenario lolos.

| No | Skenario | Status |
|:--|:--|:--|
| 1 | Register dengan field role | 400 |
| 2, 3 | Register dua akun | 201 |
| 4 | Login password salah | 401 |
| 5, 6 | Login mahasiswa dan staf | 200 |
| 7 | GET /auth/me dengan token | 200 |
| 8, 9 | GET /auth/me dan /peralatan tanpa token | 401 |
| 10 | GET /peralatan token mahasiswa | 200 |
| 11 sampai 14 | Signature diubah, payload diubah, token kedaluwarsa, secret lain | 401 |
| 15, 17, 19 | POST, PATCH, DELETE oleh mahasiswa | 403 |
| 16, 18, 20 | POST, PATCH, DELETE oleh staf | 201, 200, 204 |

### Batasan

Role dibaca dari token, jadi pencabutan role baru berlaku setelah token kedaluwarsa (bawaan 15 menit). Belum ada refresh token atau pencabutan token. Rate limiting ditambahkan pada Pertemuan 11.

## Keamanan API (Pertemuan 11)

Menjalankan: npm install, npx prisma migrate dev, npx prisma generate, npm run build, npm start. Variabel baru ada di .env.example.

### Security checklist

| Item | Risiko yang dicegah | Konfigurasi | Bukti (PowerShell) |
|:--|:--|:--|:--|
| Validasi body | Data di luar kontrak | controller, nama 3-100, field asing ditolak | POST /peralatan nama 2 huruf: 400 |
| Validasi query dan id | Error database, nilai tak terduga | validation.middleware.ts | curl.exe -i http://localhost:3008/peralatan?minJumlah=abc : 400 |
| Query terparameterisasi | SQL injection | Prisma Client, tanpa queryRawUnsafe | nama berisi ' OR '1'='1 : total 0 |
| Authentication dan role | Akses tanpa izin | JWT, periksaRole | curl.exe -i http://localhost:3008/peralatan : 401 |
| Security header | Sniffing, clickjacking | helmet | curl.exe -i http://localhost:3008/health |
| CORS terbatas | Situs lain membaca response | CORS_ORIGIN | curl.exe -i -H "Origin: https://evil.test" http://localhost:3008/health : tanpa Access-Control-Allow-Origin |
| Rate limiting | Tebak password, banjir request | global 20/15 detik, auth 5/menit, tambah data 5/menit | 1..26 \| % { curl.exe -s -o NUL -w "%{http_code} " http://localhost:3008/health } : berakhir 429 |
| Batas body | Memori habis | 100kb | body lebih dari 100kb: 413 |
| Error tanpa detail | Kebocoran informasi | error handler terpusat, X-Request-Id | JSON rusak: 400 tanpa stack trace |
| Secret | Kredensial bocor | .env diabaikan Git | git check-ignore .env |

### Hasil pengujian

Perintah: node --experimental-strip-types uji-p11.ts (23 dari 23 lolos) dan uji-p10.ts (20 dari 20 lolos). Uji memakai batas laju kecil yang diatur di dalam skrip.

### Batasan

Hitungan rate limit disimpan di memori satu proses, jadi hilang saat server restart dan tidak dibagi antar instance. Belum ada WAF atau pemantauan keamanan.

## Ketahanan Operasional (Pertemuan 12)

Komponen: AppError (src/errors/app-error.ts), error handler terpusat (src/errors/error-handler.ts),
logger JSON dengan redaksi (src/logger/logger.ts), X-Request-Id dan durasi (src/middleware/request-context.middleware.ts),
konfigurasi tervalidasi (src/config/env.ts), dan penghentian terkendali (server.ts).

Variabel baru: NODE_ENV (development, test, production) dan LOG_LEVEL (debug, info, warn, error).
Nilai yang salah menghentikan server saat start.

### Status dan kode error

| Status | Kode | Contoh |
|:--|:--|:--|
| 400 | VALIDATION_ERROR | query salah atau JSON rusak |
| 401 | UNAUTHORIZED | tanpa token |
| 403 | FORBIDDEN | bukan staf |
| 404 | NOT_FOUND | data atau endpoint tidak ada |
| 409 | CONFLICT | email atau kode sudah dipakai |
| 413 | VALIDATION_ERROR | body lebih dari 100kb |
| 429 | TOO_MANY_REQUESTS | melewati batas permintaan |
| 500 | INTERNAL | kesalahan server, rincian hanya di log |

### Baris log hasil uji

    {"waktu":"2026-12-23T00:07:26.810Z","tingkat":"warn","pesan":"request ditolak","requestId":"016abd13-e53f-449e-af07-3fe85c4de92a","status":404,"code":"NOT_FOUND"}
    {"waktu":"2026-12-23T00:07:26.811Z","tingkat":"info","pesan":"request selesai","requestId":"016abd13-e53f-449e-af07-3fe85c4de92a","method":"GET","path":"/tidak-ada","status":404,"durasiMs":2.6}
    {"waktu":"2026-12-23T00:08:14.009Z","tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGINT"}
    {"waktu":"2026-12-23T00:08:14.014Z","tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGINT"}

### Hasil pengujian

uji-p10.ts 20 lolos, uji-p11.ts 23 lolos, uji-p12.ts 11 lolos.

### Batasan

Log hanya ke terminal, belum disimpan terpusat. Redaksi hanya memeriksa nama field.

## Testing REST API (Pertemuan 13)

Test memakai `node:test` dan `node:assert/strict` bawaan Node.js.

    npm install
    npx prisma generate
    npm test
    npm run typecheck

| Berkas | Jenis | Cakupan |
|:--|:--|:--|
| tests/unit/validasi.test.ts | Unit | fungsi validasi, tanpa server dan database |
| tests/integration/peralatan.test.ts | Integrasi | endpoint lewat HTTP pada port acak |
| tests/helpers.ts | Pendukung | database test, server sementara, pengiriman request |

Test integrasi memakai `prisma/test.db` yang dibuat dari file migration, lalu dihapus setelah selesai. `dev.db` tidak disentuh. Sebelum tiap test, data dan nomor id dikosongkan sehingga hasil tidak bergantung urutan test.

### Endpoint yang diuji

| Endpoint | Kasus positif | Kasus negatif |
|:--|:--|:--|
| GET /health | 200 dan requestId | - |
| GET /peralatan | daftar kosong, filter nama | 400 query salah, 401 tanpa token |
| GET /peralatan/:id | 200 detail | 400 id bukan bilangan, 404 |
| POST /peralatan | 201 | 400 data salah, 400 JSON rusak, 409 duplikat, 403 |
| PATCH /peralatan/:id | 200 | 400 body kosong |
| DELETE /peralatan/:id | 204 | 404 |
| GET /tidak-ada | - | 404 |

Kontrak yang diperiksa: status, `code`, `details`, dan `requestId` yang sama dengan header `X-Request-Id`.

### Contoh keluaran

    # tests 30
    # suites 11
    # pass 30
    # fail 0

### Batasan

Test peralatan membuat token langsung, jadi register dan login tidak diuji di sini (diuji oleh uji-p10.ts). Rate limit dilonggarkan selama test dan diuji terpisah oleh uji-p11.ts. Script uji-p10.ts sampai uji-p12.ts masih memakai `dev.db`. Koleksi Postman tidak dibuat.

## Dokumentasi API dan Integrasi Client (Pertemuan 14)

Menjalankan:

    npm install
    npx prisma migrate deploy
    npx prisma generate
    npm run build
    npm start

- Halaman dokumentasi: http://localhost:3008/docs
- Dokumen OpenAPI 3.1: http://localhost:3008/openapi.json
- Client demo (server harus sudah menyala): npm run client
- Test: npm test, lalu npm run typecheck

Dokumen ditulis di src/docs/openapi.ts dan dipakai bersama oleh /openapi.json, /docs, client, dan test. File client demo bernama client-demo.ts karena client.ts sudah dipakai untuk koneksi Prisma.

Field opsional merek (maksimal 50 karakter) ditambahkan pada peralatan lewat migration tambah_merek. Versi API menjadi 1.1.0.

### Keluaran client

    1. Kontrak dibaca: API Peralatan Laboratorium 1.0.0
    2. GET /health -> 200 OK (sesuai kontrak)
    3. POST /auth/register -> 201 OK (sesuai kontrak)
    4. POST /auth/login -> 200 OK (sesuai kontrak)
    5. GET /peralatan -> 200 OK (sesuai kontrak)
       total peralatan: 1
    6. GET /peralatan/999999 -> 404 NOT_FOUND (sesuai kontrak)
    7. GET /peralatan?minJumlah=abc -> 400 VALIDATION_ERROR (sesuai kontrak)
    8. POST /peralatan -> 403 FORBIDDEN (sesuai kontrak)
    9. GET /peralatan -> 401 UNAUTHORIZED (sesuai kontrak)
    Selesai: semua response sesuai kontrak

Keluaran ini diambil sebelum merek ditambahkan, sehingga versinya masih 1.0.0. Hasil test terbaru: 41 pass, 0 fail.

### Batasan

Pemeriksa skema tidak memeriksa pattern dan format. Dokumen ditulis tangan, sehingga batas nilai harus diubah bersamaan dengan validasi. Test memeriksa response contoh, bukan seluruh batas. Client demo membuat akun uji baru di dev.db setiap dijalankan.

## Deployment dan Finalisasi (Pertemuan 15)

### Memasang, menguji, membangun, menjalankan

    npm install
    copy .env.example .env
    node buat-secret.mjs
    npx prisma migrate deploy
    npx prisma generate
    npm test
    npm run typecheck
    npm run build
    npm run preflight
    npm start

npm start menjalankan dist/server.js. Saat mengembangkan bisa memakai npm run start:dev.

### Variabel environment

| Nama | Keterangan |
|:--|:--|
| NODE_ENV | development, test, atau production |
| PORT | port server, bawaan 3008 |
| DATABASE_URL | alamat SQLite, wajib saat production |
| JWT_SECRET | wajib, minimal 32 byte, tidak di-commit |
| JWT_EXPIRES_IN | masa berlaku token |
| CORS_ORIGIN | origin yang diizinkan |
| LOG_LEVEL | debug, info, warn, atau error |
| RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX | pembatas request umum |
| RATE_LIMIT_AUTH_MAX, RATE_LIMIT_TULIS_MAX | pembatas register, login, dan tambah data |
| SHUTDOWN_TIMEOUT_MS | batas penutupan server, bawaan 10000 |

### Kesehatan

- GET /health: proses hidup, tidak memeriksa database.
- GET /ready: database bisa dibaca, 200 siap atau 503 belum.

### Docker

    docker compose up --build

Service migrasi menjalankan prisma migrate deploy sekali sebelum API menyala. JWT_SECRET diambil dari .env. Untuk memeriksa berkas pakai docker compose config -q agar secret tidak tercetak.

Docker belum terpasang di laptop pengerjaan, sehingga Dockerfile dan compose.yaml belum diuji.

### Hasil pengujian

npm test: 49 pass, 0 fail. npm run typecheck dan npm run build tanpa error.

npm run preflight (development): lingkungan development, buildSiap true, masalah kosong, lulus.

NODE_ENV=production npm run preflight: lingkungan production, buildSiap true, masalah kosong, lulus. DATABASE_URL terbaca dari .env.

Penghentian server (npm run uji:shutdown, Windows):

    [uji] kirim SIGTERM (dipicu lewat IPC karena Windows), request belum selesai
    {"tingkat":"info","pesan":"sinyal penghentian diterima","sinyal":"SIGTERM"}
    {"tingkat":"info","pesan":"request selesai","method":"POST","path":"/auth/login","status":401}
    {"tingkat":"info","pesan":"server berhenti dengan bersih","sinyal":"SIGTERM"}
    [uji] hasil request yang sedang berjalan: 401, exit code server 0

Windows tidak bisa mengirim SIGTERM antar proses, sehingga sinyal dipicu dari dalam proses server. Yang diuji adalah handler penutupan, bukan pengiriman sinyal oleh sistem operasi.

### Keputusan teknis

- Struktur route, controller, service dipertahankan agar tiap lapisan punya satu tugas.
- Error dikumpulkan di satu error handler supaya bentuk response sama dan detail internal tidak bocor.
- Konfigurasi dibaca sekali, semua masalah dilaporkan sekaligus, lalu dibekukan.

### Batasan

Data disimpan di SQLite berupa file. Di hosting yang tidak menyimpan file secara permanen, data hilang saat deploy ulang. Aplikasi belum di-deploy ke hosting. Kondisi 503 pada /ready diuji dengan fungsi tiruan, bukan dengan merusak database asli.
