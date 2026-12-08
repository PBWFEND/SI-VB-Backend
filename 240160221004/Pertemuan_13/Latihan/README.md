# Prak Backend Pertemuan 13 — REST API Buku

Proyek demonstrasi REST API sederhana menggunakan Express 5 dan TypeScript dengan mode `--experimental-strip-types` bawaan Node.js. Fokus proyek adalah pemisahan lapisan controller, service, validation, dan error handler terpusat, serta pengujian unit dan integrasi memakai test runner bawaan Node.js.

Nama    : Aprilliana Fratiwi
NPM     : 240160221004
Kelas   : SI -VB

## Menjalankan Server

    npm start

Server berjalan pada http://localhost:3013.

Cek kesehatan:

    curl http://localhost:3013/health

Hentikan dengan `Ctrl + C`.

## Endpoint

### GET /health

Response 200:

    {
      "success": true,
      "data": { "status": "up" },
      "requestId": "uuid"
    }

### GET /api/buku

Query opsional: `judul` (case-insensitive, maksimal 100 karakter), `minStok` (bilangan bulat non-negatif).

Contoh:

    curl "http://localhost:3013/api/buku?judul=clean&minStok=3"

### GET /api/buku/:id

Response 200 jika ditemukan, 404 `NOT_FOUND` jika tidak ada, 400 `VALIDATION_ERROR` jika id bukan bilangan bulat positif.

### POST /api/buku

Body JSON:

    {
      "judul": "Clean Code",
      "penulis": "Robert Martin",
      "stok": 5
    }

Aturan:
- `judul` wajib, maksimal 100 karakter.
- `penulis` wajib, maksimal 80 karakter.
- `stok` opsional, bilangan bulat non-negatif, default 0.

Response 201 saat berhasil, 400 `VALIDATION_ERROR` dengan `details` saat tidak valid, 409 `CONFLICT` saat duplikat (judul dan penulis sama, case-insensitive).

Contoh:

    curl -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"stok\":5}"

### DELETE /api/buku/:id

Response 204 tanpa body saat berhasil, 404 `NOT_FOUND` jika tidak ada, 400 `VALIDATION_ERROR` jika id tidak valid.

Contoh:

    curl -X DELETE http://localhost:3013/api/buku/1

### Endpoint tidak dikenal

Response 404 `NOT_FOUND` dengan bentuk error seragam.

## Kontrak Response

Sukses:

    {
      "success": true,
      "message": "pesan",
      "data": {},
      "requestId": "uuid"
    }

Gagal:

    {
      "success": false,
      "code": "VALIDATION_ERROR | NOT_FOUND | CONFLICT | INTERNAL",
      "message": "pesan",
      "details": [],
      "requestId": "uuid"
    }

Header `X-Request-Id` selalu dikirim dan nilainya sama dengan `requestId` pada body.

## Bukti Pengujian 
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>npm start

> prak-backend-pertemuan-13@1.0.0 start
> node --experimental-strip-types server.ts

server berjalan pada http://localhost:3013
{"waktu":"2026-11-27T16:08:15.775Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"223c2ce8-183d-4a90-9ea3-169280525f76","statusCode":400,"code":"VALIDATION_ERROR"}
{"waktu":"2026-11-27T16:08:29.501Z","tingkat":"warn","pesan":"Judul dan penulis sudah terdaftar, silakan gunakan data lain","requestId":"9530d63e-f3a8-4933-8967-493ccf0cf755","statusCode":409,"code":"CONFLICT"}
{"waktu":"2026-11-27T16:08:44.408Z","tingkat":"warn","pesan":"Buku dengan id 999 tidak ditemukan","requestId":"c225bfb6-cdce-43ea-be03-958bd94f78f5","statusCode":404,"code":"NOT_FOUND"}
Terminate batch job (Y/N)? y

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>npm test

> prak-backend-pertemuan-13@1.0.0 test
> node --experimental-strip-types --test tests/unit/validasi.test.ts tests/integration/buku.test.ts

▶ GET /health
  ✔ mengembalikan 200 disertai pengenal request (226.175862ms)
✔ GET /health (239.00957ms)
▶ POST /api/buku
  ✔ membuat buku dan mengembalikan 201 (59.895316ms)
{"waktu":"2026-11-27T16:09:55.433Z","tingkat":"warn","pesan":"Judul dan penulis sudah terdaftar, silakan gunakan data lain","requestId":"302397aa-e26e-4069-8c35-5d232169004d","statusCode":409,"code":"CONFLICT"}
  ✔ menolak judul dan penulis yang sama dengan 409 (28.836545ms)
{"waktu":"2026-11-27T16:09:55.447Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"68e2d954-62f1-4cc0-8e0b-e4c4aaf38243","statusCode":400,"code":"VALIDATION_ERROR"}
  ✔ mengembalikan 400 dan details untuk body tidak valid (15.100847ms)
{"waktu":"2026-11-27T16:09:55.569Z","tingkat":"warn","pesan":"Body JSON tidak valid","requestId":"58b89fc0-6cb8-4d4e-ab3d-47ac1d21a93b","statusCode":400,"code":"VALIDATION_ERROR"}
  ✔ mengembalikan 400 untuk JSON rusak (120.041394ms)
{"waktu":"2026-11-27T16:09:55.576Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"489f489f-72c9-482c-8952-9f87fb953c12","statusCode":400,"code":"VALIDATION_ERROR"}
  ✔ menolak judul 101 karakter dengan 400 (52.701853ms)
✔ POST /api/buku (295.073301ms)
▶ GET /api/buku
  ✔ mengembalikan daftar kosong pada keadaan awal (24.781333ms)
  ✔ menyaring daftar berdasarkan minStok (56.748644ms)
{"waktu":"2026-11-27T16:09:55.722Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"1dcd146d-c9c4-486d-9f5a-9fe8779b4b4e","statusCode":400,"code":"VALIDATION_ERROR"}
  ✔ menolak minStok bukan bilangan dengan 400 (20.020622ms)
  ✔ filter judul tidak membedakan huruf besar dan kecil (16.478159ms)
  ✔ filter judul dengan huruf besar juga cocok (12.833709ms)
✔ GET /api/buku (132.501769ms)
▶ GET /api/buku/:id
  ✔ mengembalikan detail buku yang dibuat (10.868792ms)
{"waktu":"2026-11-27T16:09:55.772Z","tingkat":"warn","pesan":"Buku dengan id 999 tidak ditemukan","requestId":"660ea9cf-5af1-4843-aefd-c67e6dcdbc49","statusCode":404,"code":"NOT_FOUND"}
  ✔ mengembalikan 404 untuk id yang tidak ada (4.534278ms)
{"waktu":"2026-11-27T16:09:55.777Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"d62578e8-4fc2-4653-9d8d-9eea8b644939","statusCode":400,"code":"VALIDATION_ERROR"}
  ✔ mengembalikan 400 untuk id bukan bilangan (5.955566ms)
✔ GET /api/buku/:id (21.935012ms)
▶ DELETE /api/buku/:id
  ✔ menghapus buku dan mengembalikan 204 (10.145516ms)
{"waktu":"2026-11-27T16:09:55.802Z","tingkat":"warn","pesan":"Buku dengan id 1 tidak ditemukan","requestId":"f81b16c5-43a4-4262-bb0d-7940cf0531ec","statusCode":404,"code":"NOT_FOUND"}
  ✔ buku yang dihapus tidak lagi ditemukan (13.134059ms)
{"waktu":"2026-11-27T16:09:55.808Z","tingkat":"warn","pesan":"Buku dengan id 999 tidak ditemukan","requestId":"c52aea0d-a352-46cb-bafc-1527c52359a5","statusCode":404,"code":"NOT_FOUND"}
  ✔ mengembalikan 404 untuk id yang tidak ada (9.229491ms)
✔ DELETE /api/buku/:id (33.618777ms)
{"waktu":"2026-11-27T16:09:55.819Z","tingkat":"warn","pesan":"Endpoint GET /tidak-ada tidak ditemukan","requestId":"4cf64b69-4152-413e-b71f-509b3494cd66","statusCode":404,"code":"NOT_FOUND"}
▶ GET /tidak-ada
  ✔ mengembalikan 404 dengan bentuk error yang seragam (6.569369ms)
✔ GET /tidak-ada (6.997907ms)
ℹ tests 18
ℹ suites 6
ℹ pass 18
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1730.813999

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl http://localhost:3013/health
{"success":true,"data":{"status":"up"},"requestId":"33548f43-7508-4b1a-9520-e6dc381e470f"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"stok\":5}"
{"success":true,"message":"Buku dibuat","data":{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5},"requestId":"496accfa-a11b-4a6d-82ec-157165cdae8d"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl http://localhost:3013/api/buku
{"success":true,"message":"Daftar buku","data":[{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5}],"requestId":"3866ec28-bdd5-484c-9fff-6b1cf2fed37e"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl http://localhost:3013/api/buku/1
{"success":true,"message":"Detail buku","data":{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5},"requestId":"a5a81969-587c-4346-8be3-a4130d269914"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl "http://localhost:3013/api/buku?minStok=3"
{"success":true,"message":"Daftar buku","data":[{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5}],"requestId":"99040a87-d9d4-451d-b4d9-2755211c34ee"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"\",\"penulis\":\"\"}"
{"success":false,"code":"VALIDATION_ERROR","message":"Data tidak valid","details":["judul wajib diisi","penulis wajib diisi"],"requestId":"223c2ce8-183d-4a90-9ea3-169280525f76"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"stok\":5}"
{"success":false,"code":"CONFLICT","message":"Judul dan penulis sudah terdaftar, silakan gunakan data lain","requestId":"9530d63e-f3a8-4933-8967-493ccf0cf755"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_13\Latihan>curl http://localhost:3013/api/buku/999
{"success":false,"code":"NOT_FOUND","message":"Buku dengan id 999 tidak ditemukan","requestId":"c225bfb6-cdce-43ea-be03-958bd94f78f5"}

### Poin 5 — Percobaan sementara aturan stok > 0

Langkah pembuktian:
1. Ubah sementara `stokMentah >= 0` menjadi `stokMentah > 0` di `src/validation/buku.validation.ts`.
2. Jalankan `npm test`. Test "memakai stok nol ketika field stok tidak dikirim" gagal.
3. Kembalikan menjadi `>= 0`.
4. Jalankan `npm test` lagi. Semua test lulus.

### Poin 6 — Eksekusi test dua kali

    npm test && npm test

Bandingkan ringkasan. Keduanya harus identik, membuktikan determinisme test.