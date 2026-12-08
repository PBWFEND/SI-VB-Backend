# Mini Project Backend — Perpustakaan (UTS s.d. Resilience + Test Suite)

- Nama  : Aprilliana
- NIM   : 240160221004
- Kelas : SI-VB (Sesuaikan)

## Cara Menjalankan Project

1. Install semua dependency
   npm install

2. Migrasi database (membuat prisma/dev.db)
   npx prisma migrate dev --name init

3. Generate Prisma Client
   npx prisma generate

4. Isi data awal (Buku & User)
   npm run seed

5. Jalankan server
   npm start

Server berjalan di: http://localhost:3008

## BUKTI PENGUJIAN 
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Tugas(Mini Project)>npm start

> uts-backend-perpustakaan@1.0.0 start
> tsx server.ts

{"level":"INFO","timestamp":"2026-11-27T13:56:16.089Z","message":"🚀 API berjalan di http://localhost:3008","env":"development"}
{"level":"INFO","timestamp":"2026-11-27T13:58:21.336Z","message":"Request selesai","requestId":"4f28335b-9a67-4b1e-a5a6-bab669aada64","method":"POST","url":"/auth/login","status":200,"duration":"871ms"}
{"level":"ERROR","timestamp":"2026-11-27T13:58:43.348Z","message":"Akses ditolak. Token tidak ditemukan.","requestId":"7cbcae74-2a5b-4491-bfa1-26d48c17d15c","method":"GET","url":"/buku","stack":"Error: Akses ditolak. Token tidak ditemukan.\n    at authenticate (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\src\\middlewares\\auth.middleware.ts:9:17)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:163:13)\n    at Route.dispatch (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\route.js:123:3)\n    at handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:449:11)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:309:15\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at router.handle (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:187:3)"}
{"level":"INFO","timestamp":"2026-11-27T13:58:43.352Z","message":"Request selesai","requestId":"7cbcae74-2a5b-4491-bfa1-26d48c17d15c","method":"GET","url":"/buku","status":401,"duration":"7ms"}
{"level":"ERROR","timestamp":"2026-11-27T13:59:07.421Z","message":"Endpoint /endpoint-ngawur tidak ditemukan","requestId":"7670bbca-d36b-4fdb-81e8-73578095189f","method":"GET","url":"/endpoint-ngawur","stack":"Error: Endpoint /endpoint-ngawur tidak ditemukan\n    at <anonymous> (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\app.ts:21:8)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)\n    at C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:311:9\n    at processParams (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:619:12)\n    at next (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:305:5)\n    at read (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\read.js:59:5)\n    at jsonParser (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\body-parser\\lib\\types\\json.js:60:5)\n    at Layer.handleRequest (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\lib\\layer.js:169:33)\n    at trimPrefix (C:\\Users\\user\\Desktop\\240160221004_Aprilliana\\240160221004\\Pertemuan_13\\Tugas(Mini Project)\\node_modules\\router\\index.js:356:13)"}
{"level":"INFO","timestamp":"2026-11-27T13:59:07.427Z","message":"Request selesai","requestId":"7670bbca-d36b-4fdb-81e8-73578095189f","method":"GET","url":"/endpoint-ngawur","status":404,"duration":"25ms"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Tugas(Mini Project)>curl.exe -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\",\"password\":\"rahasia123\"}"
HTTP/1.1 200 OK
X-Powered-By: Express
X-Request-Id: 4f28335b-9a67-4b1e-a5a6-bab669aada64
Content-Type: application/json; charset=utf-8
Content-Length: 324
ETag: W/"144-tqbPdavWVgoU1nO+fJgUfIP7IKo"
Date: Fri, 27 Nov 2026 13:58:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"message":"Login berhasil","data":{"user":{"id":1,"nama":"Admin Perpus","email":"admin@example.com","role":"admin"},"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc5NTc4NzkwMSwiZXhwIjoxNzk1Nzg4ODAxfQ.DxxIJoE1TPqpcqAI-hVcV5k9vPUgBdfVDov9IhcrJwU"}}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Tugas(Mini Project)>curl.exe -i http://localhost:3008/buku
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
X-Request-Id: 7cbcae74-2a5b-4491-bfa1-26d48c17d15c
Content-Type: application/json; charset=utf-8
Content-Length: 119
ETag: W/"77-5lBjXRWcG6QAq+1BpOioECwjOoQ"
Date: Fri, 27 Nov 2026 13:58:43 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"status":"error","message":"Akses ditolak. Token tidak ditemukan.","requestId":"7cbcae74-2a5b-4491-bfa1-26d48c17d15c"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Tugas(Mini Project)>curl.exe -i http://localhost:3008/endpoint-ngawur
HTTP/1.1 404 Not Found
X-Powered-By: Express
X-Request-Id: 7670bbca-d36b-4fdb-81e8-73578095189f
Content-Type: application/json; charset=utf-8
Content-Length: 123
ETag: W/"7b-dDkX9mgW3aP3NuoItazaffWQlj4"
Date: Fri, 27 Nov 2026 13:59:07 GMT
Connection: keep-alive
Keep-Alive: timeout=5
{"status":"error","message":"Endpoint /endpoint-ngawur tidak ditemukan","requestId":"7670bbca-d36b-4fdb-81e8-73578095189f"}

## Dokumentasi Endpoint 
1. Authentication

Register:
curl -i -X POST http://localhost:3008/auth/register -H "Content-Type: application/json" -d "{\"nama\":\"Aprilliana\",\"email\":\"april@example.com\",\"password\":\"rahasia123\"}"

Login (Simpan Token):
curl -i -X POST http://localhost:3008/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@example.com\",\"password\":\"rahasia123\"}"

2. CRUD Buku

Ambil Semua Buku (Butuh Login):
curl -i -H "Authorization: Bearer <TOKEN>" http://localhost:3008/buku

Tambah Buku (Hanya Admin):
curl -i -X POST -H "Authorization: Bearer <TOKEN_ADMIN>" -H "Content-Type: application/json" -d "{\"judul\":\"Buku Baru\",\"penulis\":\"Penulis\",\"tahun\":2023,\"stok\":5}" http://localhost:3008/buku

Hapus Buku (Hanya Admin):
curl -i -X DELETE -H "Authorization: Bearer <TOKEN_ADMIN>" http://localhost:3008/buku/1

3. Transaksi Pinjam

Pinjam Buku (User):
curl -i -X POST -H "Authorization: Bearer <TOKEN_USER>" -H "Content-Type: application/json" -d "{\"bukuId\":2,\"penggunaId\":2}" http://localhost:3008/pinjaman

Kembalikan Buku:
curl -i -X PATCH -H "Authorization: Bearer <TOKEN_USER>" http://localhost:3008/pinjaman/1/kembalikan

4. Uji Ketahanan Operasional

Health Check + Header X-Request-Id:
curl.exe -i http://localhost:3008/health

Error Handler (Endpoint Tidak Ada -> 404):
curl.exe -i http://localhost:3008/endpoint-ngawur
