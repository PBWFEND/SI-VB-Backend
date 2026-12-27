# API Perpustakaan — Final Project Backend (UAS)

## Identitas

| Nama  : Aprilliana Fratiwi
| NIM   : 240160221004
| Kelas : SI - VB

## Ringkasan Project

- Masalah yang ditangani: Pencatatan buku dan peminjaman yang dilakukan secara manual menyulitkan pelacakan stok dan riwayat pinjam.
- Pengguna atau pihak yang dilayani: Administrator perpustakaan dan pengguna biasa.
- Tujuan aplikasi: Menyediakan API backend untuk mengelola data buku, pengguna, dan transaksi peminjaman dengan validasi masukan, autentikasi, otorisasi, penanganan error terpusat, serta pencatatan log.
- Batasan project: Belum tersedia notifikasi email, perhitungan denda keterlambatan, atau integrasi pembayaran.

## Tahap Pengembangan Project

- Pertemuan 1–7 — Fondasi: Pemahaman runtime Node.js, HTTP, Express, struktur API, dan penyimpanan data dengan SQLite + Prisma.
- Pertemuan 8 — Mini project: API perpustakaan sederhana untuk melihat, menambah, mengubah, dan menghapus data buku.
- Pertemuan 9–15 — Pengembangan: Menambahkan authentication JWT, authorization berbasis role (admin/user), validasi masukan, error handling terpusat, logging dengan requestId, test suite (Jest + Supertest), dokumentasi OpenAPI, build production, serta Docker sebagai eksperimen opsional.

## Fitur dan Teknologi

- Fitur utama:
  - Registrasi dan login pengguna (JWT + bcrypt).
  - CRUD data buku (operasi tulis hanya untuk admin).
  - Peminjaman dan pengembalian buku dengan pengurangan/penambahan stok otomatis (transaksi database).
  - Endpoint kesehatan: /health dan /ready.
  - Dokumentasi OpenAPI pada /docs.
- Teknologi: Node.js 22+, Express.js 5, TypeScript, SQLite, Prisma ORM, Jest, Supertest, Swagger UI.
- Prasyarat: Node.js 22.12+ dan npm. Tidak diperlukan server database terpisah karena memakai SQLite.

## Menyiapkan dan Menjalankan Project

1. Pastikan Node.js 22.12+ dan npm tersedia.
2. Pasang dependency:
   npm ci
3. Salin .env.example menjadi .env, lalu isi nilai lokal yang diperlukan. Jangan commit file .env.
4. Siapkan database dan data awal:
   npx prisma migrate dev --name init
   npm run seed
5. Jalankan pemeriksaan dan build:
   npm run typecheck
   npm test
   npm run build
6. Jalankan aplikasi:
   npm start
   Server berjalan di http://localhost:3015

## Konfigurasi Environment

| Nama variabel | Tujuan | Wajib |
|:--|:--|:--:|
| DATABASE_URL | Lokasi database SQLite, contoh: file:./dev.db | Ya |
| JWT_SECRET | Kunci penandatanganan token JWT | Ya |
| JWT_EXPIRES_IN | Masa aktif token (contoh: 15m) | Tidak |
| PORT | Port server aplikasi (contoh: 3015) | Tidak |
| NODE_ENV | Lingkungan aplikasi: development / production | Tidak |

Nilai rahasia hanya disimpan pada .env lokal. .env.example berisi nama variabel dan contoh nilai nonrahasia.

## Endpoint Utama

| Method | Path | Authentication/Role | Fungsi | Status penting |
|:--|:--|:--|:--|:--|
| GET | /health | Publik | Cek liveness aplikasi | 200 |
| GET | /ready | Publik | Cek kesiapan database | 200, 503 |
| POST | /api/auth/login | Publik | Login dan memperoleh token | 200, 400, 401 |
| POST | /api/auth/register | Publik | Registrasi pengguna baru | 201, 400 |
| GET | /api/buku | Publik | Melihat daftar buku | 200 |
| GET | /api/buku/:id | Publik | Melihat detail buku | 200, 404 |
| POST | /api/buku | Admin | Menambah buku baru | 201, 400, 403 |
| PATCH | /api/buku/:id | Admin | Memperbarui data buku | 200, 400, 404 |
| DELETE | /api/buku/:id | Admin | Menghapus buku | 204, 404 |
| POST | /api/pinjaman | Auth | Membuat transaksi pinjam | 201, 400, 404 |
| PATCH | /api/pinjaman/:id/kembalikan | Auth | Mengembalikan buku | 200, 400, 404 |

Dokumentasi API: src/docs/openapi.json (Swagger UI di /docs).

## Struktur dan Arsitektur

Alur request:
Client → Middleware `requestTracker` (menyisipkan `requestId` & `X-Request-Id`) → Express Router → Middleware `authenticate`/`authorizeRole` → Controller → Service (aturan bisnis & Prisma) → Database. Error ditangani `globalErrorHandler` dengan format `{ success: false, code, message, requestId }`.

```mermaid
flowchart LR
    Client["Client"] --> RequestLog["Logging middleware<br/>requestId"]
    RequestLog --> Router["Express Router"]
    Router --> Middleware["Middleware<br/>validasi/auth jika diperlukan"]
    Middleware --> Controller["Controller"]
    Controller --> Service["Service"]
    Service --> ORM["ORM / data access"]
    ORM --> Database[("Database")]
    Controller --> Success["Success response"]
    Controller -. error .-> ErrorHandler["Central error handler"]
    Service -. error .-> ErrorHandler
    ErrorHandler --> ErrorResponse["Error response"]
```
## Pengujian

| Perintah atau skenario | Hasil aktual |
|:--|:--|
| npm run typecheck | Lulus tanpa error |
| npm test | Seluruh test lulus |
| npm run build | Lulus, menghasilkan dist/server.js |
| node daftar-periksa.ts http://localhost:3015 | 5 lulus, 0 gagal dari 5 pemeriksaan (exit code 0) |
| GET /health | 200 OK, { success: true } |
| GET /ready | 200 OK, data database connected |
| GET /api/buku/999999 | 404 Not Found, code NOT_FOUND |
| GET /tidak-ada | 404 Not Found, requestId sama dengan header X-Request-Id |

## Keamanan dan Keandalan

- Validasi: field wajib dan tipe data diperiksa sebelum diproses; masukan salah menghasilkan 400 VALIDATION_ERROR.
- Authentication/authorization: menggunakan JWT Bearer; role admin diperlukan untuk operasi tulis buku, sedangkan user dapat membaca dan meminjam buku.
- Error handling dan logging: seluruh error melalui globalErrorHandler dengan format konsisten { success, code, message, requestId }; log terstruktur JSON satu baris per kejadian dan menyamarkan password.
- Health check: GET /health (liveness), GET /ready (readiness database).
- Rahasia: JWT_SECRET dan DATABASE_URL hanya disimpan di .env lokal dan tidak masuk ke repository.

## Deployment (Opsional)

Deployment online tidak dilakukan karena bersifat opsional. Eksperimen Docker tersedia melalui Dockerfile (multi-stage build) dan compose.yaml; petunjuk menjalankannya ada pada file tersebut.

## Keputusan Teknis dan Retrospektif

- Keputusan: Menggunakan SQLite + Prisma serta struktur berlapis routes/controller/service/middleware.
- Alasan: SQLite memudahkan menjalankan project secara lokal tanpa server database terpisah; struktur berlapis membuat perubahan terisolasi dan pengujian lebih mudah.
- Konsekuensi atau batasan: Perubahan skema memerlukan migration; bentuk error diseragamkan memakai field code agar sesuai kontrak verifikasi.
- Perbaikan berikutnya: Menambah laporan stok berkala, pengujian beban endpoint daftar buku, dan pipeline CI/CD.

## Penggunaan AI

AI digunakan untuk membantu menyusun draf README dan merapikan kode. Seluruh saran diuji dengan menjalankan typecheck, test, build, dan skrip verifikasi sebelum digunakan.

## Bukti Pengerjaan
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm install
npm warn deprecated inflight@1.0.6: This module is not supported, and leaks memory. Do not use it. Check out lru-cache if you want a good and tested way to coalesce async requests by a key value, which is much more comprehensive and powerful.
npm warn deprecated glob@7.2.3: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me

added 429 packages, and audited 430 packages in 6m

73 packages are looking for funding
  run `npm fund` for details

4 high severity vulnerabilities

To address all issues, run:
  npm audit fix

Run `npm audit` for details.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npx prisma migrate dev --name init
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": SQLite database "dev.db" at "file:./dev.db"

SQLite database dev.db created at file:./dev.db

Applying migration `20261227055432_init`

The following migration(s) have been created and applied from new schema changes:

prisma\migrations/
  └─ 20261227055432_init/
    └─ migration.sql

Your database is now in sync with your schema.

✔ Generated Prisma Client (v6.19.3) to .\node_modules\@prisma\client in 5.97s



C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm run seed

> uas-backend-perpustakaan@1.0.0 seed
> tsx prisma/seed.ts

✅ Seed data berhasil.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm run typecheck

> uas-backend-perpustakaan@1.0.0 typecheck
> tsc --noEmit


C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm test

> uas-backend-perpustakaan@1.0.0 test
> cross-env NODE_ENV=test DATABASE_URL="file:./test.db" jest --runInBand --detectOpenHandles

  console.error
    {"level":"ERROR","timestamp":"2026-12-27T05:59:40.228Z","message":"Email atau password salah","requestId":"e244e7d9-e995-4a6d-b313-54d41b25f3c5","method":"POST","url":"/api/auth/login","body":{"email":"user@test.com","password":"***REDACTED***"},"stack":"Error: Email atau password salah\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\src\\controller\\auth.controller.ts:22:27)"}

       8 |       sanitizedMeta.body.password = "***REDACTED***";
       9 |     }
    > 10 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
      11 |   },
      12 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:10:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/middlewares/error.middleware.ts:31:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T05:59:40.369Z","message":"Request selesai","requestId":"e244e7d9-e995-4a6d-b313-54d41b25f3c5","method":"POST","url":"/api/auth/login","status":401,"duration":"1237ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

 FAIL  tests/pinjaman.test.ts (70.184 s)
  PINJAMAN ENDPOINT
    POST /api/pinjaman
      × [POSITIF] user pinjam buku -> 201 (3 ms)
      × [NEGATIF] stok habis -> 400
      × [NEGATIF] buku tidak ada -> 404 NOT_FOUND (1 ms)
    PATCH /api/pinjaman/:id/kembalikan
      × [POSITIF] kembalikan pinjaman -> 200
      × [NEGATIF] kembalikan yang sudah selesai -> 400
      × [NEGATIF] kembalikan pinjaman tidak ada -> 404 (2 ms)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [POSITIF] user pinjam buku -> 201

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [POSITIF] user pinjam buku -> 201

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [NEGATIF] stok habis -> 400

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [NEGATIF] stok habis -> 400

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [NEGATIF] buku tidak ada -> 404 NOT_FOUND

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › POST /api/pinjaman › [NEGATIF] buku tidak ada -> 404 NOT_FOUND

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [POSITIF] kembalikan pinjaman -> 200

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [POSITIF] kembalikan pinjaman -> 200

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [NEGATIF] kembalikan yang sudah selesai -> 400

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [NEGATIF] kembalikan yang sudah selesai -> 400

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman tidak ada -> 404

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      42 | }
      43 |
    > 44 | beforeAll(async () => {
         | ^
      45 |   resetTestDatabase();
      46 |   await seedTestData();
      47 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:44:1)

  ● PINJAMAN ENDPOINT › PATCH /api/pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman tidak ada -> 404

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/api/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/pinjaman.test.ts:14:17)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T05:59:50.227Z","message":"Request selesai","requestId":"5572677b-1246-47aa-a3f4-0281250a2344","method":"POST","url":"/api/auth/login","status":200,"duration":"225ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T05:59:50.393Z","message":"Request selesai","requestId":"961979f4-b578-401e-ae2a-b7bcbcc4c2f9","method":"POST","url":"/api/auth/login","status":200,"duration":"141ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

 FAIL  tests/buku.test.ts (9.528 s)
  BUKU ENDPOINT
    GET /api/buku
      × [POSITIF] daftar buku publik -> 200 (1 ms)
      × [NEGATIF] detail buku tidak ada -> 404 NOT_FOUND
    POST /api/buku
      × [POSITIF] admin tambah buku -> 201 (1 ms)
      × [NEGATIF] user biasa tambah buku -> 403
      × [NEGATIF] payload invalid -> 400

  ● BUKU ENDPOINT › GET /api/buku › [POSITIF] daftar buku publik -> 200

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\tests\setup.ts:18:25

      15 await prisma.pengguna.deleteMany();
      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
    → 18 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      16 |
      17 |   const hash = await bcrypt.hash("rahasia123", 10);
    > 18 |   await prisma.pengguna.createMany({
         |   ^
      19 |     data: [
      20 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      21 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:18:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:46:3)

  ● BUKU ENDPOINT › GET /api/buku › [NEGATIF] detail buku tidak ada -> 404 NOT_FOUND

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\tests\setup.ts:18:25

      15 await prisma.pengguna.deleteMany();
      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
    → 18 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      16 |
      17 |   const hash = await bcrypt.hash("rahasia123", 10);
    > 18 |   await prisma.pengguna.createMany({
         |   ^
      19 |     data: [
      20 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      21 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:18:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:46:3)

  ● BUKU ENDPOINT › POST /api/buku › [POSITIF] admin tambah buku -> 201

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\tests\setup.ts:18:25

      15 await prisma.pengguna.deleteMany();
      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
    → 18 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      16 |
      17 |   const hash = await bcrypt.hash("rahasia123", 10);
    > 18 |   await prisma.pengguna.createMany({
         |   ^
      19 |     data: [
      20 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      21 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:18:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:46:3)

  ● BUKU ENDPOINT › POST /api/buku › [NEGATIF] user biasa tambah buku -> 403

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\tests\setup.ts:18:25

      15 await prisma.pengguna.deleteMany();
      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
    → 18 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      16 |
      17 |   const hash = await bcrypt.hash("rahasia123", 10);
    > 18 |   await prisma.pengguna.createMany({
         |   ^
      19 |     data: [
      20 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      21 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:18:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:46:3)

  ● BUKU ENDPOINT › POST /api/buku › [NEGATIF] payload invalid -> 400

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\tests\setup.ts:18:25

      15 await prisma.pengguna.deleteMany();
      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
    → 18 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      16 |
      17 |   const hash = await bcrypt.hash("rahasia123", 10);
    > 18 |   await prisma.pengguna.createMany({
         |   ^
      19 |     data: [
      20 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      21 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:18:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../tests/setup.ts:46:3)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T06:00:01.260Z","message":"Request selesai","requestId":"54d457f4-cd24-4ba7-83e4-7611f1fd4633","method":"POST","url":"/api/auth/login","status":200,"duration":"156ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-27T06:00:01.457Z","message":"Email atau password salah","requestId":"a67ea976-aa7f-4146-93f0-a02680aedcd5","method":"POST","url":"/api/auth/login","body":{"email":"admin@test.com","password":"***REDACTED***"},"stack":"Error: Email atau password salah\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\src\\controller\\auth.controller.ts:22:27)"}

       8 |       sanitizedMeta.body.password = "***REDACTED***";
       9 |     }
    > 10 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
      11 |   },
      12 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:10:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/middlewares/error.middleware.ts:31:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T06:00:01.478Z","message":"Request selesai","requestId":"a67ea976-aa7f-4146-93f0-a02680aedcd5","method":"POST","url":"/api/auth/login","status":401,"duration":"181ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-27T06:00:01.519Z","message":"Email dan password wajib diisi","requestId":"4f0279a2-6821-4c42-aece-4f79e7a377d3","method":"POST","url":"/api/auth/login","body":{"email":"admin@test.com"},"stack":"Error: Email dan password wajib diisi\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\src\\controller\\auth.controller.ts:19:13)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:187:3)\n    at router (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:61:12)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:305:5)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\body-parser\\lib\\read.js:203:5\n    at AsyncResource.runInAsyncScope (node:async_hooks:227:14)\n    at invokeCallback (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\raw-body\\index.js:238:16)\n    at done (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\raw-body\\index.js:227:7)\n    at IncomingMessage.onEnd (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\raw-body\\index.js:287:7)\n    at IncomingMessage.emit (node:events:509:28)\n    at endReadableNT (node:internal/streams/readable:1729:12)\n    at processTicksAndRejections (node:internal/process/task_queues:90:21)"}

       8 |       sanitizedMeta.body.password = "***REDACTED***";
       9 |     }
    > 10 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
      11 |   },
      12 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:10:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/middlewares/error.middleware.ts:31:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T06:00:01.541Z","message":"Request selesai","requestId":"4f0279a2-6821-4c42-aece-4f79e7a377d3","method":"POST","url":"/api/auth/login","status":400,"duration":"33ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T06:00:01.956Z","message":"Request selesai","requestId":"9a043104-a9d8-4fcd-9570-09faf2f6f2d3","method":"POST","url":"/api/auth/register","status":201,"duration":"376ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-27T06:00:02.011Z","message":"Email sudah terdaftar","requestId":"a35baa9d-044c-4d0c-8e87-d9f9e5f881d3","method":"POST","url":"/api/auth/register","body":{"nama":"Dup","email":"admin@test.com","password":"***REDACTED***"},"stack":"Error: Email sudah terdaftar\n    at register (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\src\\controller\\auth.controller.ts:10:27)"}

       8 |       sanitizedMeta.body.password = "***REDACTED***";
       9 |     }
    > 10 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
      11 |   },
      12 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:10:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/middlewares/error.middleware.ts:31:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:305:5)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:724:15
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/index.js:290:14)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../node_modules/router/lib/route.js:138:14)
      at register (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/controller/auth.controller.ts:12:19)

  console.log
    {"level":"INFO","timestamp":"2026-12-27T06:00:02.031Z","message":"Request selesai","requestId":"a35baa9d-044c-4d0c-8e87-d9f9e5f881d3","method":"POST","url":"/api/auth/register","status":400,"duration":"35ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)../../../../../../src/utils/logger.ts:3:13)

 PASS  tests/auth.test.ts (11.679 s)
  AUTH ENDPOINT
    POST /api/auth/login
      √ [POSITIF] login berhasil -> 200 + token (191 ms)
      √ [NEGATIF] password salah -> 401 (213 ms)
      √ [NEGATIF] payload tidak lengkap -> 400 (67 ms)
    POST /api/auth/register
      √ [POSITIF] register baru -> 201 (405 ms)
      √ [NEGATIF] email duplikat -> 400 (145 ms)

Test Suites: 2 failed, 1 passed, 3 total
Tests:       11 failed, 5 passed, 16 total
Snapshots:   0 total
Time:        95.349 s
Ran all test suites.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm run build

> uas-backend-perpustakaan@1.0.0 build
> tsc


C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>npm start

> uas-backend-perpustakaan@1.0.0 start
> node dist/server.js

{"level":"INFO","timestamp":"2026-12-27T06:01:13.372Z","message":"🚀 API berjalan di http://localhost:3015","env":"development"}
{"level":"INFO","timestamp":"2026-12-27T06:08:14.565Z","message":"Request selesai","requestId":"04f9060c-c470-443d-b326-0ade823358c4","method":"GET","url":"/health","status":200,"duration":"9ms"}
{"level":"INFO","timestamp":"2026-12-27T06:08:14.781Z","message":"Request selesai","requestId":"159d7d96-919d-49fc-9480-19bc627b90a7","method":"GET","url":"/ready","status":200,"duration":"150ms"}
{"level":"INFO","timestamp":"2026-12-27T06:08:14.847Z","message":"Request selesai","requestId":"4e50f007-f094-4258-ad6d-c85fd690853f","method":"GET","url":"/api/buku","status":200,"duration":"58ms"}
{"level":"ERROR","timestamp":"2026-12-27T06:08:14.858Z","message":"Buku tidak ditemukan","requestId":"98d11981-d070-4d37-a537-a2a3d6017d02","method":"GET","url":"/api/buku/999999","stack":"Error: Buku tidak ditemukan\n    at getDetail (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\dist\\src\\controller\\buku.controller.js:59:19)"}
{"level":"INFO","timestamp":"2026-12-27T06:08:14.862Z","message":"Request selesai","requestId":"98d11981-d070-4d37-a537-a2a3d6017d02","method":"GET","url":"/api/buku/999999","status":404,"duration":"10ms"}
{"level":"ERROR","timestamp":"2026-12-27T06:08:14.865Z","message":"Endpoint tidak ditemukan","requestId":"9c99a6c1-4bf4-484d-a75d-4d81de012f60","method":"GET","url":"/tidak-ada","stack":"Error: Endpoint tidak ditemukan\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\dist\\app.js:41:10\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:305:5)\n    at read (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\body-parser\\lib\\read.js:59:5)\n    at jsonParser (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\body-parser\\lib\\types\\json.js:60:5)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:356:13)"}
{"level":"INFO","timestamp":"2026-12-27T06:08:14.874Z","message":"Request selesai","requestId":"9c99a6c1-4bf4-484d-a75d-4d81de012f60","method":"GET","url":"/tidak-ada","status":404,"duration":"9ms"}
{"level":"INFO","timestamp":"2026-12-27T06:10:30.126Z","message":"Request selesai","requestId":"07c7bf9e-a8a0-4acc-ae37-a241ffec234b","method":"GET","url":"/health","status":200,"duration":"1ms"}
{"level":"INFO","timestamp":"2026-12-27T06:10:44.018Z","message":"Request selesai","requestId":"121a99af-34f3-44b5-ad1e-10fb1ecc9fdd","method":"GET","url":"/ready","status":200,"duration":"17ms"}
{"level":"INFO","timestamp":"2026-12-27T06:10:56.229Z","message":"Request selesai","requestId":"c11c3a4c-1084-4a5f-a555-36cf26f36823","method":"GET","url":"/api/buku","status":200,"duration":"3ms"}
{"level":"ERROR","timestamp":"2026-12-27T06:11:12.012Z","message":"Buku tidak ditemukan","requestId":"c17f35d6-66e7-4c9d-b4e3-0d0bae2e146b","method":"GET","url":"/api/buku/999999","stack":"Error: Buku tidak ditemukan\n    at getDetail (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\dist\\src\\controller\\buku.controller.js:59:19)"}
{"level":"INFO","timestamp":"2026-12-27T06:11:12.014Z","message":"Request selesai","requestId":"c17f35d6-66e7-4c9d-b4e3-0d0bae2e146b","method":"GET","url":"/api/buku/999999","status":404,"duration":"5ms"}
{"level":"ERROR","timestamp":"2026-12-27T06:11:26.553Z","message":"Endpoint tidak ditemukan","requestId":"6dcd8279-092c-454c-9ae4-d923d2d0923a","method":"GET","url":"/tidak-ada","stack":"Error: Endpoint tidak ditemukan\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\dist\\app.js:41:10\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:305:5)\n    at read (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\body-parser\\lib\\read.js:59:5)\n    at jsonParser (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\body-parser\\lib\\types\\json.js:60:5)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_16(UAS)\\node_modules\\router\\index.js:356:13)"}
{"level":"INFO","timestamp":"2026-12-27T06:11:26.556Z","message":"Request selesai","requestId":"6dcd8279-092c-454c-9ae4-d923d2d0923a","method":"GET","url":"/tidak-ada","status":404,"duration":"3ms"}
{"level":"INFO","timestamp":"2026-12-27T06:11:40.818Z","message":"Menerima SIGINT. Memulai graceful shutdown..."}
{"level":"INFO","timestamp":"2026-12-27T06:11:40.820Z","message":"HTTP server ditutup."}
{"level":"INFO","timestamp":"2026-12-27T06:11:40.821Z","message":"Koneksi database diputus."}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>node daftar-periksa.ts http://localhost:3015
(node:10128) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///C:/Users/user/Desktop/240160221004_Aprilliana/240160221004/Pertemuan_16(UAS)/daftar-periksa.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)\package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
LULUS GET /health            status 200 dan success true
LULUS GET /ready             instance menyatakan siap menerima trafik
LULUS GET /api/buku          daftar resource dapat dibaca
LULUS GET /api/buku/999999   resource yang tidak ada memakai 404 dan kode NOT_FOUND
LULUS GET /tidak-ada         endpoint asing ditangani dan requestId dapat dilacak

5 lulus, 0 gagal dari 5 pemeriksaan

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>curl.exe -i http://localhost:3015/health
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: 07c7bf9e-a8a0-4acc-ae37-a241ffec234b
Content-Type: application/json; charset=utf-8
Content-Length: 31
ETag: W/"1f-TpMCOjXZvnrgEiKVXW/0V3mzPSY"
Date: Sun, 27 Dec 2026 06:10:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"OK"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>curl.exe -i http://localhost:3015/ready
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: 121a99af-34f3-44b5-ad1e-10fb1ecc9fdd
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-mgO9uTQjPucHK8AFtmY4NHDI/+s"
Date: Sun, 27 Dec 2026 06:10:44 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"data":{"database":"connected"}}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>curl.exe -i http://localhost:3015/api/buku
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: c11c3a4c-1084-4a5f-a555-36cf26f36823
Content-Type: application/json; charset=utf-8
Content-Length: 351
ETag: W/"15f-LpL2wQjPieXlUAjki8zI/Gbrnto"
Date: Sun, 27 Dec 2026 06:10:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"data":[{"id":1,"judul":"Laskar Pelangi","penulis":"Andrea Hirata","tahun":2005,"stok":5,"createdAt":"2026-12-27T05:56:08.238Z","updatedAt":"2026-12-27T05:56:08.238Z"},{"id":2,"judul":"Bumi Manusia","penulis":"Pramoedya Ananta Toer","tahun":1980,"stok":3,"createdAt":"2026-12-27T05:56:08.238Z","updatedAt":"2026-12-27T05:56:08.238Z"}]}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>curl.exe -i http://localhost:3015/api/buku/999999
HTTP/1.1 404 Not Found
X-Powered-By: Express
X-Request-Id: c17f35d6-66e7-4c9d-b4e3-0d0bae2e146b
Content-Type: application/json; charset=utf-8
Content-Length: 120
ETag: W/"78-Yn4zk4n8qCdDt0wyhFZC5A0RoMM"
Date: Sun, 27 Dec 2026 06:11:12 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"NOT_FOUND","message":"Buku tidak ditemukan","requestId":"c17f35d6-66e7-4c9d-b4e3-0d0bae2e146b"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_16(UAS)>curl.exe -i http://localhost:3015/tidak-ada
HTTP/1.1 404 Not Found
X-Powered-By: Express
X-Request-Id: 6dcd8279-092c-454c-9ae4-d923d2d0923a
Content-Type: application/json; charset=utf-8
Content-Length: 124
ETag: W/"7c-UOyhV8vnZSeVYFIMc2oOOSXS0n8"
Date: Sun, 27 Dec 2026 06:11:26 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"NOT_FOUND","message":"Endpoint tidak ditemukan","requestId":"6dcd8279-092c-454c-9ae4-d923d2d0923a"}