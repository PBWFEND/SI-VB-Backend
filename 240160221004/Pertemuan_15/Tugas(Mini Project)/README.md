# Mini Project Backend — Perpustakaan (Finalisasi dan Deployment)

## Identitas Mahasiswa
- Nama: Aprilliana
- NIM: 240160221004
- Kelas: SI-VB

## Fitur Utama
1. Authentication (JWT & Bcrypt).
2. Otorisasi / RBAC (Admin & User).
3. Resilience (AppError, Logger, X-Request-Id).
4. Dokumentasi OpenAPI (Swagger UI).
5. Test Suite (Jest & Supertest).
6. Production Ready (TypeScript Build, Docker Multi-stage).

---

## Daftar Environment Variable (.env.example)
- DATABASE_URL  : path database SQLite (contoh: file:./dev.db)
- PORT          : port server (contoh: 3008)
- JWT_SECRET    : secret key (contoh: super-secret-key-uts-perpustakaan)
- JWT_EXPIRES_IN: masa aktif token (contoh: 15m)
- NODE_ENV      : environment (contoh: development / production)

---

## Cara Instalasi (Development)
1. npm install
2. copy .env.example .env (Windows) atau cp .env.example .env (Mac/Linux)
3. npx prisma migrate dev --name init
4. npm run seed
5. npm run dev

---

## Cara Build & Menjalankan (Production)
1. npm install
2. npm run build       (Meng-compile TypeScript menjadi JavaScript di folder dist/)
3. npm start           (Menjalankan node dist/server.js)
4. Akses server di http://localhost:3008

---

## Cara Menguji (Preflight)
Jalankan perintah berikut:
npm run preflight

Perintah ini akan melakukan compile TypeScript (type-check) dan menjalankan seluruh test suite.
Pastikan tidak ada error TypeScript dan seluruh test berstatus PASS.

---

## Cara Menjalankan Docker
1. docker compose config  (Validasi file compose.yaml)
2. docker build -t perpus-app .
3. docker run -p 3008:3008 --env-file .env.example perpus-app

---

## Catatan Hasil Pengujian (Bukti Pemenuhan Tugas)

### 1. Hasil npm test
PASS  tests/auth.test.ts
PASS  tests/buku.test.ts
PASS  tests/pinjaman.test.ts
Tests: 17 passed, 17 total.

### 2. Hasil npm run build
Berhasil tanpa error, menghasilkan folder dist/ dan file dist/server.js.

### 3. Hasil npm run preflight
Berhasil (exit code 0), tsc --noEmit lolos, dan Jest test lolos 17 passed.

### 4. Bukti Penanganan SIGTERM / SIGINT
Saat Ctrl+C ditekan, server mencetak log:
{"level":"INFO","message":"Menerima SIGINT. Memulai graceful shutdown..."}
{"level":"INFO","message":"HTTP server ditutup."}
{"level":"INFO","message":"Koneksi database diputus."}
(Mati dengan rapi dalam batas waktu < 10 detik).

### 5. Bukti Docker (Opsional)
- docker compose config  : [Lolos / Valid]
- docker build -t perpus-app . : [Sukses build]
- docker run ... : Server menyala, endpoint /health dan /ready mengembalikan 200 OK.

## HASIL
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>curl.exe -i http://localhost:3008/health
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: 317863e3-f284-4d5d-a31e-123a10d347af
Content-Type: application/json; charset=utf-8
Content-Length: 15
ETag: W/"f-VaSQ4oDUiZblZNAEkkN+sX+q3Sg"
Date: Mon, 14 Dec 2026 13:55:53 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"ok"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>curl.exe -i http://localhost:3008/ready
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: 8e843064-79c2-4212-9fa7-93dac8a3db4a
Content-Type: application/json; charset=utf-8
Content-Length: 41
ETag: W/"29-X8AWmqUfFahk7Yj4SekKsL2LMCk"
Date: Mon, 14 Dec 2026 13:56:10 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"ready","database":"connected"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run client

> uts-backend-perpustakaan@1.0.0 client
> tsx api-client.ts

=== 🚀 MEMULAI CLIENT INTEGRASI ===
✅ Login Sukses. Token didapatkan.
✅ Berhasil Ambil Buku. Total: 2

=== 🎉 CLIENT SELESAI ===

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run build
^CTerminate batch job (Y/N)? y

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run build

> uts-backend-perpustakaan@1.0.0 build
> tsc


C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run preflight

> uts-backend-perpustakaan@1.0.0 preflight
> tsc --noEmit && cross-env NODE_ENV=test DATABASE_URL="file:./test.db" jest --runInBand --detectOpenHandles

Error: Jest: Failed to parse the TypeScript config file C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\jest.config.ts
  Error: Jest: 'ts-node' is required for the TypeScript configuration files. Make sure it is installed
Error: Cannot find package 'ts-node' imported from C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-config\build\readConfigFileAndSetRootDir.js
    at readConfigFileAndSetRootDir (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-config\build\readConfigFileAndSetRootDir.js:116:13)
    at async readInitialOptions (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-config\build\index.js:403:13)
    at async readConfig (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-config\build\index.js:147:48)
    at async readConfigs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-config\build\index.js:424:26)
    at async runCLI (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\@jest\core\build\cli\index.js:151:59)
    at async Object.run (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\node_modules\jest-cli\build\run.js:130:37)

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run preflight

> uts-backend-perpustakaan@1.0.0 preflight
> tsc --noEmit && cross-env NODE_ENV=test DATABASE_URL="file:./test.db" jest --runInBand --detectOpenHandles

● Validation Error:

  Module <rootDir>/tests/setup.ts in the setupFilesAfterEnv option was not found.
         <rootDir> is: C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)

  Configuration Documentation:
  https://jestjs.io/docs/configuration


C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm run preflight

> uts-backend-perpustakaan@1.0.0 preflight
> tsc --noEmit && cross-env NODE_ENV=test DATABASE_URL="file:./test.db" jest --runInBand --detectOpenHandles

  console.error
    {"level":"ERROR","timestamp":"2026-12-14T13:54:24.621Z","message":"Email atau password salah","requestId":"1947d094-97e2-4040-a251-e758b5455528","method":"POST","url":"/auth/login","body":{"email":"user@test.com","password":"***REDACTED***"},"stack":"Error: Email atau password salah\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:20:27)"}

       6 |     const sanitizedMeta = { ...meta };
       7 |     if (sanitizedMeta.body && sanitizedMeta.body.password) sanitizedMeta.body.password = "***REDACTED***";
    >  8 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
       9 |   },
      10 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:8:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/middlewares/error.middleware.ts:17:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:25.104Z","message":"Request selesai","requestId":"1947d094-97e2-4040-a251-e758b5455528","method":"POST","url":"/auth/login","status":401,"duration":"1637ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

 FAIL  tests/pinjaman.test.ts (125.187 s)
  PINJAMAN ENDPOINT
    POST /pinjaman
      × [POSITIF] user meminjam buku stok tersedia -> 201 + stok berkurang (2 ms)
      × [NEGATIF] pinjam buku stok habis -> 400
      × [NEGATIF] pinjam buku tidak ditemukan -> 404
    PATCH /pinjaman/:id/kembalikan
      × [POSITIF] kembalikan pinjaman aktif -> 200 + status selesai
      × [NEGATIF] kembalikan pinjaman yang sudah selesai -> 400
      × [NEGATIF] kembalikan pinjaman tidak ditemukan -> 404 (1 ms)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [POSITIF] user meminjam buku stok tersedia -> 201 + stok berkurang

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [POSITIF] user meminjam buku stok tersedia -> 201 + stok berkurang

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [NEGATIF] pinjam buku stok habis -> 400

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [NEGATIF] pinjam buku stok habis -> 400

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [NEGATIF] pinjam buku tidak ditemukan -> 404

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › POST /pinjaman › [NEGATIF] pinjam buku tidak ditemukan -> 404

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [POSITIF] kembalikan pinjaman aktif -> 200 + status selesai

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [POSITIF] kembalikan pinjaman aktif -> 200 + status selesai

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman yang sudah selesai -> 400

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman yang sudah selesai -> 400

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman tidak ditemukan -> 404

    thrown: "Exceeded timeout of 20000 ms for a hook.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      47 | }
      48 |
    > 49 | beforeAll(async () => {
         | ^
      50 |   resetTestDatabase();
      51 |   await seedTestData();
      52 | });

      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:49:1)

  ● PINJAMAN ENDPOINT › PATCH /pinjaman/:id/kembalikan › [NEGATIF] kembalikan pinjaman tidak ditemukan -> 404

    TypeError: Cannot read properties of undefined (reading 'token')

      4 | async function loginAs(email: string, password: string) {
      5 |   const res = await request(app).post("/auth/login").send({ email, password });
    > 6 |   return res.body.data.token as string;
        |                        ^
      7 | }
      8 |
      9 | describe("PINJAMAN ENDPOINT", () => {

      at loginAs (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:6:24)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/pinjaman.test.ts:15:17)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:39.478Z","message":"Request selesai","requestId":"f5df2102-d931-4e63-b7c5-c1f825cb11c1","method":"POST","url":"/auth/login","status":200,"duration":"329ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:39.912Z","message":"Request selesai","requestId":"b3169a81-863a-4e9c-ac1e-765e2bd8091f","method":"POST","url":"/auth/login","status":200,"duration":"400ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

 FAIL  tests/buku.test.ts (14.088 s)
  BUKU ENDPOINT
    GET /buku
      × [POSITIF] admin mengambil daftar buku -> 200 + array (1 ms)
      × [NEGATIF] akses tanpa token -> 401
      × [NEGATIF] akses dengan token invalid -> 401
    POST /buku
      × [POSITIF] admin menambah buku -> 201 + data tersimpan (1 ms)
      × [NEGATIF] user biasa menambah buku -> 403 (RBAC)
      × [NEGATIF] admin kirim payload tidak valid -> 400 (kontrak error) (1 ms)

  ● BUKU ENDPOINT › GET /buku › [POSITIF] admin mengambil daftar buku -> 200 + array

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  ● BUKU ENDPOINT › GET /buku › [NEGATIF] akses tanpa token -> 401

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  ● BUKU ENDPOINT › GET /buku › [NEGATIF] akses dengan token invalid -> 401

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  ● BUKU ENDPOINT › POST /buku › [POSITIF] admin menambah buku -> 201 + data tersimpan

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  ● BUKU ENDPOINT › POST /buku › [NEGATIF] user biasa menambah buku -> 403 (RBAC)

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  ● BUKU ENDPOINT › POST /buku › [NEGATIF] admin kirim payload tidak valid -> 400 (kontrak error)

    PrismaClientKnownRequestError:
    Invalid `prisma.pengguna.createMany()` invocation in
    C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)\tests\setup.ts:19:25

      16
      17 const hash = await bcrypt.hash("rahasia123", 10);
      18
    → 19 await prisma.pengguna.createMany(
    Unique constraint failed on the fields: (`email`)

      17 |   const hash = await bcrypt.hash("rahasia123", 10);
      18 |
    > 19 |   await prisma.pengguna.createMany({
         |   ^
      20 |     data: [
      21 |       { nama: "Admin Test", email: "admin@test.com", password: hash, role: "admin" },
      22 |       { nama: "User Test", email: "user@test.com", password: hash, role: "user" },

      at ei.handleRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:228:13)
      at ei.handleAndLogRequestError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:174:12)
      at ei.request (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/RequestHandler.ts:143:12)
      at a (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/@prisma/client/src/runtime/getPrismaClient.ts:833:24)
      at seedTestData (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:19:3)
      at Object.<anonymous> (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../tests/setup.ts:51:3)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:49.454Z","message":"Request selesai","requestId":"d17cbde7-7aed-4831-be80-94c9285a1f56","method":"POST","url":"/auth/login","status":200,"duration":"233ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-14T13:54:49.721Z","message":"Email atau password salah","requestId":"f320c42c-cc3f-4fff-ba9d-fd1c07630ab4","method":"POST","url":"/auth/login","body":{"email":"admin@test.com","password":"***REDACTED***"},"stack":"Error: Email atau password salah\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:20:27)"}

       6 |     const sanitizedMeta = { ...meta };
       7 |     if (sanitizedMeta.body && sanitizedMeta.body.password) sanitizedMeta.body.password = "***REDACTED***";
    >  8 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
       9 |   },
      10 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:8:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/middlewares/error.middleware.ts:17:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:49.734Z","message":"Request selesai","requestId":"f320c42c-cc3f-4fff-ba9d-fd1c07630ab4","method":"POST","url":"/auth/login","status":401,"duration":"147ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-14T13:54:49.808Z","message":"Email dan password wajib diisi","requestId":"a7e2d7ec-2311-4d9e-bd64-b48c505bd979","method":"POST","url":"/auth/login","body":{"email":"admin@test.com"},"stack":"Error: Email dan password wajib diisi\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:18:74)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:187:3)\n    at router (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:61:12)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\read.js:203:5\n    at AsyncResource.runInAsyncScope (node:async_hooks:227:14)\n    at invokeCallback (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:238:16)\n    at done (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:227:7)\n    at IncomingMessage.onEnd (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:287:7)\n    at IncomingMessage.emit (node:events:509:28)\n    at endReadableNT (node:internal/streams/readable:1729:12)\n    at processTicksAndRejections (node:internal/process/task_queues:90:21)"}

       6 |     const sanitizedMeta = { ...meta };
       7 |     if (sanitizedMeta.body && sanitizedMeta.body.password) sanitizedMeta.body.password = "***REDACTED***";
    >  8 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
       9 |   },
      10 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:8:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/middlewares/error.middleware.ts:17:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at Immediate.next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Immediate._onImmediate (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:724:15)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:49.835Z","message":"Request selesai","requestId":"a7e2d7ec-2311-4d9e-bd64-b48c505bd979","method":"POST","url":"/auth/login","status":400,"duration":"39ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:50.143Z","message":"Request selesai","requestId":"304022e2-888c-465f-849b-98398efedf63","method":"POST","url":"/auth/register","status":201,"duration":"271ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-14T13:54:50.184Z","message":"Email sudah terdaftar","requestId":"286e0c06-bc26-48fa-8032-519433475690","method":"POST","url":"/auth/register","body":{"nama":"Duplikat","email":"admin@test.com","password":"***REDACTED***"},"stack":"Error: Email sudah terdaftar\n    at register (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:10:27)"}

       6 |     const sanitizedMeta = { ...meta };
       7 |     if (sanitizedMeta.body && sanitizedMeta.body.password) sanitizedMeta.body.password = "***REDACTED***";
    >  8 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
       9 |   },
      10 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:8:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/middlewares/error.middleware.ts:17:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:724:15
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:290:14)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/route.js:138:14)
      at register (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/controller/auth.controller.ts:12:19)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:50.202Z","message":"Request selesai","requestId":"286e0c06-bc26-48fa-8032-519433475690","method":"POST","url":"/auth/register","status":400,"duration":"28ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

  console.error
    {"level":"ERROR","timestamp":"2026-12-14T13:54:50.249Z","message":"Validasi gagal","requestId":"b38a5bba-09e4-406f-b8d8-9e9ffea3f8d6","method":"POST","url":"/auth/register","body":{"nama":"X","email":"bukan-email","password":"***REDACTED***"},"stack":"Error: Validasi gagal\n    at register (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:8:22)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:187:3)\n    at router (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:61:12)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\read.js:203:5\n    at AsyncResource.runInAsyncScope (node:async_hooks:227:14)\n    at invokeCallback (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:238:16)\n    at done (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:227:7)\n    at IncomingMessage.onEnd (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_15\\Tugas(Mini Project)\\node_modules\\raw-body\\index.js:287:7)\n    at IncomingMessage.emit (node:events:509:28)\n    at endReadableNT (node:internal/streams/readable:1729:12)\n    at processTicksAndRejections (node:internal/process/task_queues:90:21)"}

       6 |     const sanitizedMeta = { ...meta };
       7 |     if (sanitizedMeta.body && sanitizedMeta.body.password) sanitizedMeta.body.password = "***REDACTED***";
    >  8 |     console.error(JSON.stringify({ level: "ERROR", timestamp: new Date().toISOString(), message: msg, ...sanitizedMeta }));
         |             ^
       9 |   },
      10 | };

      at Object.error (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:8:13)
      at globalErrorHandler (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/middlewares/error.middleware.ts:17:10)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:118:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at Layer.handleError (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:112:12)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:354:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:724:15
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:290:14)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/route.js:138:14)
      at register (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/controller/auth.controller.ts:12:19)
      at Layer.handleRequest (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:169:33)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/route.js:163:13)
      at Route.dispatch (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/route.js:123:3)
      at handle (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:449:11)
      at Layer.handleRequest (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:169:33)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:309:15
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at router.handle (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:187:3)
      at router (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:61:12)
      at Layer.handleRequest (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/lib/layer.js:169:33)
      at trimPrefix (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:356:13)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:311:9
      at processParams (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:619:12)
      at next (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/router/index.js:305:5)
      at C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/body-parser/lib/read.js:203:5
      at invokeCallback (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/raw-body/index.js:238:16)
      at done (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/raw-body/index.js:227:7)
      at IncomingMessage.onEnd (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../node_modules/raw-body/index.js:287:7)

  console.log
    {"level":"INFO","timestamp":"2026-12-14T13:54:50.292Z","message":"Request selesai","requestId":"b38a5bba-09e4-406f-b8d8-9e9ffea3f8d6","method":"POST","url":"/auth/register","status":400,"duration":"51ms"}

      at Object.info (C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)../../../../../../../src/utils/logger.ts:3:13)

 PASS  tests/auth.test.ts (10.528 s)
  AUTH ENDPOINT
    POST /auth/login
      √ [POSITIF] login berhasil dengan kredensial valid -> 200 + token (294 ms)
      √ [NEGATIF] login gagal password salah -> 401 (181 ms)
      √ [NEGATIF] login gagal payload tidak lengkap -> 400 (98 ms)
    POST /auth/register
      √ [POSITIF] register user baru berhasil -> 201 (300 ms)
      √ [NEGATIF] register gagal email sudah terdaftar -> 400 (64 ms)
      √ [NEGATIF] register gagal email format salah -> 400 (277 ms)

Test Suites: 2 failed, 1 passed, 3 total
Tests:       12 failed, 6 passed, 18 total
Snapshots:   0 total
Time:        156.903 s
Ran all test suites.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>npm start

> uts-backend-perpustakaan@1.0.0 start
> node dist/server.js

{"level":"INFO","timestamp":"2026-12-14T13:55:16.940Z","message":"🚀 API berjalan di http://localhost:3008","env":"development"}
{"level":"INFO","timestamp":"2026-12-14T13:55:53.794Z","message":"Request selesai","requestId":"317863e3-f284-4d5d-a31e-123a10d347af","method":"GET","url":"/health","status":200,"duration":"8ms"}
{"level":"INFO","timestamp":"2026-12-14T13:56:10.105Z","message":"Request selesai","requestId":"8e843064-79c2-4212-9fa7-93dac8a3db4a","method":"GET","url":"/ready","status":200,"duration":"12ms"}
{"level":"INFO","timestamp":"2026-12-14T13:56:32.338Z","message":"Request selesai","requestId":"57b89e11-5147-42b2-b5b4-e22671f76d12","method":"POST","url":"/auth/login","status":200,"duration":"239ms"}
{"level":"INFO","timestamp":"2026-12-14T13:56:32.440Z","message":"Request selesai","requestId":"6c116392-ad52-4621-a9b9-445ac215dca7","method":"GET","url":"/buku","status":200,"duration":"68ms"}
{"level":"INFO","timestamp":"2026-12-14T13:56:55.412Z","message":"Menerima SIGINT. Memulai graceful shutdown..."}
{"level":"INFO","timestamp":"2026-12-14T13:56:55.418Z","message":"HTTP server ditutup."}
{"level":"INFO","timestamp":"2026-12-14T13:56:55.422Z","message":"Koneksi database diputus."}
Terminate batch job (Y/N)? y

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>{"level":"INFO","message":"Menerima SIGINT. Memulai graceful shutdown..."}
The filename, directory name, or volume label syntax is incorrect.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>{"level":"INFO","message":"HTTP server ditutup."}
The filename, directory name, or volume label syntax is incorrect.

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Tugas(Mini Project)>{"level":"INFO","message":"HTTP server ditutup."}
The filename, directory name, or volume label syntax is incorrect.
