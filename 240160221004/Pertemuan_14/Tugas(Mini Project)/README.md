# Mini Project Backend — Perpustakaan (Dokumentasi API & Demo Integrasi)

## Identitas Mahasiswa
- Nama: Aprilliana
- NIM: 240160221004
- Kelas: SI-VB

## Fitur Utama
1. Authentication (Pertemuan 9): Registrasi dan Login menggunakan JWT.
2. Keamanan Password: Menggunakan bcryptjs untuk hashing password.
3. Otorisasi / RBAC (Pertemuan 10): Role admin (bisa CRUD) dan user (hanya baca & pinjam).
4. Ketahanan Operasional (Pertemuan 11): AppError, Logger JSON, X-Request-Id, Graceful shutdown.
5. CRUD Buku & Pinjaman (UTS): Transaksi database relasional (stok otomatis berkurang/bertambah).
6. Test Suite (Pertemuan 13): Pengujian otomatis menggunakan Jest + Supertest (17 skenario test).
7. Dokumentasi OpenAPI & Demo Client (Pertemuan 14): Dokumentasi Swagger UI dan Client Integrasi dengan validasi skema.

---

## Cara Menjalankan Server
Buka terminal/CMD di folder project ini, lalu jalankan perintah berikut secara berurutan:

1. Install dependency
   npm install

2. Migrasi database
   npx prisma migrate dev --name init

3. Generate Prisma Client
   npx prisma generate

4. Isi data awal (Buku & User)
   npm run seed

5. Jalankan server
   npm start

Server akan berjalan di: http://localhost:3008
(Jangan tutup CMD ini saat melakukan pengujian).

---

## Akun Bawaan (Hasil Seed)
- Admin: admin@example.com / rahasia123
- User Biasa: budi@example.com / rahasia123

---

## Cara Pengujian Lengkap (Sesuai Ketentuan Dosen)

### A. Pengujian Skema Error & Request ID (Manual)
Jalankan perintah curl berikut di CMD baru untuk membuktikan skema error:

1. Uji Error 400 (Payload tidak lengkap):
   curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\"}"
   (Cek response: status 400, JSON memiliki "status": "error", "message", dan "requestId").

2. Uji Error 401 (Akses tanpa token):
   curl.exe -i http://localhost:3008/buku
   (Cek response: status 401, JSON memiliki "status": "error", "message", dan "requestId").

3. Uji Error 404 (Endpoint tidak ditemukan):
   curl.exe -i http://localhost:3008/endpoint-ngawur
   (Cek response: status 404, JSON memiliki "status": "error", "message", dan "requestId").
---

## Dokumentasi Endpoint (Curl Manual)

1. Login (Simpan Token):
curl -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\",\"password\":\"rahasia123\"}"

2. Ambil Buku (Gunakan Token):
curl -i -H "Authorization: Bearer <TOKEN>" http://localhost:3008/buku

3. Pinjam Buku:
curl -i -X POST -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d "{\"bukuId\":1,\"penggunaId\":2}" http://localhost:3008/pinjaman

---

## Struktur Folder Lengkap

Tugas(Mini Project)\
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── jest.config.js
├── client.ts
├── api-client.ts       
├── app.ts
├── server.ts
├── README.md
├── prisma\
│   ├── schema.prisma
│   ├── seed.ts
│   ├── dev.db          
│   └── test.db         
├── src\
│   ├── docs\
│   │   └── openapi.json 
│   ├── config\
│   │   └── env.ts
│   ├── errors\
│   │   └── AppError.ts
│   ├── middlewares\
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── request.middleware.ts
│   ├── utils\
│   │   └── logger.ts
│   ├── routes\
│   │   ├── auth.routes.ts
│   │   ├── buku.routes.ts
│   │   └── pinjaman.routes.ts
│   ├── controller\
│   │   ├── auth.controller.ts
│   │   ├── buku.controller.ts
│   │   └── pinjaman.controller.ts
│   └── service\
│       ├── auth.service.ts
│       ├── buku.service.ts
│       └── pinjaman.service.ts
└── tests\
    ├── setup.ts
    ├── auth.test.ts
    ├── buku.test.ts
    └── pinjaman.test.ts

---

## Bukti Pengujian
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Tugas(Mini Project)>npm start

> uts-backend-perpustakaan@1.0.0 start
> tsx server.ts

{"level":"INFO","timestamp":"2026-12-13T10:34:01.460Z","message":"🚀 API berjalan di http://localhost:3008","env":"development"}
{"level":"ERROR","timestamp":"2026-12-13T10:37:21.682Z","message":"Email dan password wajib diisi","requestId":"44794bad-9b38-41b7-b541-c9e15090b6d3","method":"POST","url":"/auth/login","body":{"email":"admin@example.com"},"stack":"Error: Email dan password wajib diisi\n    at login (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\src\\controller\\auth.controller.ts:21:13)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:187:3)"}
{"level":"INFO","timestamp":"2026-12-13T10:37:21.720Z","message":"Request selesai","requestId":"44794bad-9b38-41b7-b541-c9e15090b6d3","method":"POST","url":"/auth/login","status":400,"duration":"1569ms"}
{"level":"ERROR","timestamp":"2026-12-13T10:37:52.464Z","message":"Akses ditolak. Token tidak ditemukan.","requestId":"9061bde1-b933-4b1c-9011-32f0a1faeef3","method":"GET","url":"/buku","stack":"Error: Akses ditolak. Token tidak ditemukan.\n    at authenticate (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\src\\middlewares\\auth.middleware.ts:9:17)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:187:3)"}
{"level":"INFO","timestamp":"2026-12-13T10:37:52.467Z","message":"Request selesai","requestId":"9061bde1-b933-4b1c-9011-32f0a1faeef3","method":"GET","url":"/buku","status":401,"duration":"4ms"}
{"level":"ERROR","timestamp":"2026-12-13T10:38:10.511Z","message":"Endpoint /endpoint-ngawur tidak ditemukan","requestId":"d336ee87-cea4-4de3-a8fa-d6c849dd73d5","method":"GET","url":"/endpoint-ngawur","stack":"Error: Endpoint /endpoint-ngawur tidak ditemukan\n    at <anonymous> (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\app.ts:26:8)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at read (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\read.js:59:5)\n    at jsonParser (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\types\\json.js:60:5)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_14\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)"}
{"level":"INFO","timestamp":"2026-12-13T10:38:10.514Z","message":"Request selesai","requestId":"d336ee87-cea4-4de3-a8fa-d6c849dd73d5","method":"GET","url":"/endpoint-ngawur","status":404,"duration":"4ms"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Tugas(Mini Project)>curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\"}"
HTTP/1.1 400 Bad Request
X-Powered-By: Express
X-Request-Id: 44794bad-9b38-41b7-b541-c9e15090b6d3
Content-Type: application/json; charset=utf-8
Content-Length: 112
ETag: W/"70-OvU256Uv771jRp1tjgF80lXqnwo"
Date: Sun, 13 Dec 2026 10:37:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"status":"error","message":"Email dan password wajib diisi","requestId":"44794bad-9b38-41b7-b541-c9e15090b6d3"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Tugas(Mini Project)>curl.exe -i http://localhost:3008/buku
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
X-Request-Id: 9061bde1-b933-4b1c-9011-32f0a1faeef3
Content-Type: application/json; charset=utf-8
Content-Length: 119
ETag: W/"77-O4D40Lq0o1c0X6QZ9DDXaHPY0nA"
Date: Sun, 13 Dec 2026 10:37:52 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"status":"error","message":"Akses ditolak. Token tidak ditemukan.","requestId":"9061bde1-b933-4b1c-9011-32f0a1faeef3"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Tugas(Mini Project)>curl.exe -i http://localhost:3008/endpoint-ngawur
HTTP/1.1 404 Not Found
X-Powered-By: Express
X-Request-Id: d336ee87-cea4-4de3-a8fa-d6c849dd73d5
Content-Type: application/json; charset=utf-8
Content-Length: 123
ETag: W/"7b-RiOCWuaKFVeScqMNFpChiWWEGGM"
Date: Sun, 13 Dec 2026 10:38:10 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"status":"error","message":"Endpoint /endpoint-ngawur tidak ditemukan","requestId":"d336ee87-cea4-4de3-a8fa-d6c849dd73d5"}