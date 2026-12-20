# Prak Backend Pertemuan 13 — REST API Buku

Proyek demonstrasi REST API sederhana menggunakan Express 5 dan TypeScript dengan mode `--experimental-strip-types` bawaan Node.js. Fokus proyek adalah pemisahan lapisan controller, service, validation, dan error handler terpusat, serta pengujian unit dan integrasi memakai test runner bawaan Node.js.

## Menjalankan Server

    npm start

Server berjalan pada http://localhost:3013.

Cek kesehatan:

    curl.exe http://localhost:3013/health

Hentikan dengan `Ctrl + C`.

## Endpoint

### GET /health

Response 200:
```json
{"success":true,"data":{"status":"up"},"requestId":"e205797b-0540-4bc1-8e6d-583896f4c667"}
```

### GET /api/buku

Query opsional: `judul` (case-insensitive, maksimal 100 karakter), `minStok` (bilangan bulat non-negatif).

Contoh:

    curl.exe "http://localhost:3013/api/buku?judul=clean&minStok=3"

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
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan13\latihan> npm start
npm notice run prak-backend-pertemuan-13@1.0.0 start
npm notice run node --experimental-strip-types server.ts
server berjalan pada http://localhost:3013
{"waktu":"2026-12-19T14:08:28.218Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"53840bf8-5874-4406-93a4-8909bb9e8025","statusCode":400,"code":"VALIDATION_ERROR"}
{"waktu":"2026-12-19T14:10:44.109Z","tingkat":"warn","pesan":"Body JSON tidak valid","requestId":"bf89a03d-69d2-4584-95d3-37d9a638caa1","statusCode":400,"code":"VALIDATION_ERROR"}
{"waktu":"2026-12-19T14:10:53.217Z","tingkat":"warn","pesan":"Judul dan penulis sudah terdaftar, silakan gunakan data lain","requestId":"8551cfca-f48d-48fa-adc3-8d72face69c8","statusCode":409,"code":"CONFLICT"}
{"waktu":"2026-12-19T14:11:37.290Z","tingkat":"warn","pesan":"Buku dengan id 12 tidak ditemukan","requestId":"025c6e66-8303-4743-9d59-d9d5a41f638e","statusCode":404,"code":"NOT_FOUND"}

# NPM TEST
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan13\latihan> npm test
npm notice run prak-backend-pertemuan-13@1.0.0 test
npm notice run node --experimental-strip-types --test tests/unit/validasi.test.ts tests/integration/buku.test.ts
▶ GET /health
  ✔ mengembalikan 200 disertai pengenal request (225.6556ms)
✔ GET /health (245.3704ms)
▶ POST /api/buku
  ✔ membuat buku dan mengembalikan 201 (110.21ms)
  ✔ menolak judul dan penulis yang sama dengan 409 (51.6653ms)
  ✔ mengembalikan 400 dan details untuk body tidak valid (53.2471ms)
  ✔ mengembalikan 400 untuk JSON rusak (191.7562ms)
  ✔ menolak judul 101 karakter dengan 400 (11.4517ms)
✔ POST /api/buku (419.8814ms)
▶ GET /api/buku
  ✔ mengembalikan daftar kosong pada keadaan awal (21.6416ms)
  ✔ menyaring daftar berdasarkan minStok (35.8829ms)
  ✔ menolak minStok bukan bilangan dengan 400 (17.1253ms)
  ✔ filter judul tidak membedakan huruf besar dan kecil (16.8156ms)
  ✔ filter judul dengan huruf besar juga cocok (32.5044ms)
✔ GET /api/buku (125.3311ms)
▶ GET /api/buku/:id
  ✔ mengembalikan detail buku yang dibuat (32.9913ms)
  ✔ mengembalikan 404 untuk id yang tidak ada (8.342ms)
  ✔ mengembalikan 400 untuk id bukan bilangan (14.6829ms)
✔ GET /api/buku/:id (56.8319ms)
▶ DELETE /api/buku/:id
  ✔ menghapus buku dan mengembalikan 204 (37.8903ms)
  ✔ buku yang dihapus tidak lagi ditemukan (34.8041ms)
  ✔ mengembalikan 404 untuk id yang tidak ada (6.4629ms)
✔ DELETE /api/buku/:id (80.1825ms)
▶ GET /tidak-ada
  ✔ mengembalikan 404 dengan bentuk error yang seragam (20.5191ms)
✔ GET /tidak-ada (25.3987ms)
▶ validasiDataBuku
  ✔ menerima data lengkap dan membuang spasi di sekitar teks (4.5173ms)
  ✔ memakai stok nol ketika `field` stok tidak dikirim (0.4894ms)
  ✔ mengumpulkan beberapa kesalahan dalam satu AppError (1.0719ms)
  ✔ menolak stok negatif (0.4265ms)
  ✔ menolak judul lebih dari 100 karakter (0.396ms)
  ✔ menolak body yang bukan objek (0.3354ms)
✔ validasiDataBuku (12.2726ms)
▶ validasiFilter
  ✔ menerima minStok berupa teks bilangan (0.7739ms)
  ✔ menolak minStok yang bukan bilangan (0.473ms)
  ✔ menolak judul yang berupa array (0.4397ms)
✔ validasiFilter (2.2963ms)
ℹ tests 27
ℹ suites 8
ℹ pass 27
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2529.507

### 1. Health Check — 200 OK

```bash
curl.exe http://localhost:3013/health
```
response:
```json
{"success":true,"data":{"status":"up"},"requestId":"e205797b-0540-4bc1-8e6d-583896f4c667"}
```

### 2. Create Buku — 201 Created

```bash
curl.exe -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"stok\":5}"
```
response:
```json
HTTP/1.1 201 Created
X-Request-Id: b94f4d64-6610-402f-9888-703f228f8ab9
Content-Type: application/json; charset=utf-8
Content-Length: 163
ETag: W/"a3-+crRjVQnGKsEjIlz8vb+Q9iJ+Jc"
Date: Sat, 19 Dec 2026 14:06:19 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"Buku dibuat","data":{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5},"requestId":"b94f4d64-6610-402f-9888-703f228f8ab9"}
```

### 3. Get List Buku — 200 OK

```bash
curl.exe http://localhost:3013/api/buku
```
response:
```json
{"success":true,"message":"Daftar buku","data":[{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5}],"requestId":"b918c8e1-5a2b-4f29-bf58-8378c7e2b8cd"}
```

### 4. Get Detail Buku — 200 OK

```bash
curl.exe http://localhost:3013/api/buku/1
```
response:
```json
{"success":true,"message":"Detail buku","data":{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5},"requestId":"f55d1a5d-396b-4a10-a5a9-abaa9963c36e"}
```

### 5. Filter Buku (`minStok`) — 200 OK

```bash
curl.exe "http://localhost:3013/api/buku?minStok=3"
```
response:
```json
{"success":true,"message":"Daftar buku","data":[{"id":1,"judul":"Clean Code","penulis":"Robert Martin","stok":5}],"requestId":"bbb698dd-dd05-462a-8427-d2bbe5b37318"}
```

### 6. Create Tidak Valid — 400 Bad Request

```bash
curl.exe -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"\",\"penulis\":\"\"}"
```
response:
```json
HTTP/1.1 400 Bad Request
X-Request-Id: 53840bf8-5874-4406-93a4-8909bb9e8025
Content-Type: application/json; charset=utf-8
Content-Length: 177
ETag: W/"b1-kV9SY9iZ4CRoD5sqp3EC5UsRvHk"
Date: Sat, 19 Dec 2026 14:08:28 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"VALIDATION_ERROR","message":"Data tidak valid","details":["judul wajib diisi","penulis wajib diisi"],"requestId":"53840bf8-5874-4406-93a4-8909bb9e8025"}
```

### 7. Create Duplikat — 409 Conflict

```bash
curl -X POST http://localhost:3013/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Clean Code\",\"penulis\":\"Robert Martin\",\"stok\":5}"
```
response:
```json
HTTP/1.1 409 Conflict
X-Request-Id: 8551cfca-f48d-48fa-adc3-8d72face69c8
Content-Type: application/json; charset=utf-8
Content-Length: 159
ETag: W/"9f-KYehPq2bnw00KDFIRK3S+C+fhNg"
Date: Sat, 19 Dec 2026 14:10:53 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"code":"CONFLICT","message":"Judul dan penulis sudah terdaftar, silakan gunakan data lain","requestId":"8551cfca-f48d-48fa-adc3-8d72face69c8"}
```

### 8. Detail Buku Tidak Ditemukan — 404 Not Found

```bash
curl.exe http://localhost:3013/api/buku/12
```
response:
```json
{"success":false,"code":"NOT_FOUND","message":"Buku dengan id 12 tidak ditemukan","requestId":"025c6e66-8303-4743-9d59-d9d5a41f638e"}
```

### Poin 5 — Percobaan sementara aturan stok > 0

Langkah pembuktian:
1. Ubah sementara validasi stok di src/validation/buku.validation.ts dari >= 0 menjadi > 0. 
2. Jalankan npm test; test “memakai stok nol ketika field stok tidak dikirim” akan gagal.
3. Kembalikan menjadi `>= 0`.
4. Jalankan `npm test` lagi. Semua test lulus.


### POSTMAN
PS C:\Users\USER\Desktop\240160221005_Cinta\240160221005\pertemuan13\latihan> npm run test:postman
npm notice run prak-backend-pertemuan-13@1.0.0 test:postman
npm notice run npx --yes newman@6.2.3 run postman/perpustakaan.postman_collection.json -e postman/perpustakaan.postman_environment.json
npm notice run prak-backend-pertemuan-13@1.0.0 npx
npm notice run newman run postman/perpustakaan.postman_collection.json -e postman/perpustakaan.postman_environment.json
(node:4796) [DEP0176] DeprecationWarning: fs.F_OK is deprecated, use fs.constants.F_OK instead
(Use `node --trace-deprecation ...` to show where the warning was created)
newman

Perpustakaan — Pertemuan 13

→ GET /health
  GET http://localhost:3013/health [200 OK, 354B, 75ms]
  √  status 200
  √  header X-Request-Id ada

→ GET /api/buku — daftar kosong
  GET http://localhost:3013/api/buku [200 OK, 366B, 13ms]
  √  status 200
  √  data berupa array

→ POST /api/buku — valid
  POST http://localhost:3013/api/buku [201 Created, 439B, 67ms]
  √  status 201

→ POST /api/buku — duplikat 409
  POST http://localhost:3013/api/buku [201 Created, 439B, 6ms]
  1. status 409
  2. code CONFLICT

→ POST /api/buku — judul kosong 400
  POST http://localhost:3013/api/buku [400 Bad Request, 429B, 16ms]
  √  status 400
  √  code VALIDATION_ERROR

→ GET /api/buku/:id — detail
  GET http://localhost:3013/api/buku/1 [200 OK, 434B, 5ms]
  √  status 200
  3. judul sesuai

→ GET /api/buku?judul= — case-insensitive
  GET http://localhost:3013/api/buku?judul=Buku 1797690768831 [200 OK, 366B, 9ms]
  √  status 200
  4. hasil ditemukan

→ GET /api/buku?minStok=1
  GET http://localhost:3013/api/buku?minStok=1 [200 OK, 507B, 5ms]
  √  status 200

→ GET /api/buku?minStok=abc — 400
  GET http://localhost:3013/api/buku?minStok=abc [400 Bad Request, 459B, 6ms]
  √  status 400
  √  code VALIDATION_ERROR

→ GET /api/buku/9999 — 404
  GET http://localhost:3013/api/buku/9999 [404 Not Found, 407B, 8ms]
  √  status 404
  √  code NOT_FOUND

→ DELETE /api/buku/:id — 204
  DELETE http://localhost:3013/api/buku/1 [204 No Content, 163B, 3ms]
  √  status 204

→ GET /tidak-ada — 404
  GET http://localhost:3013/tidak-ada [404 Not Found, 411B, 5ms]
  √  status 404
  √  code NOT_FOUND

┌─────────────────────────┬──────────────────┬──────────────────┐
│                         │         executed │           failed │
├─────────────────────────┼──────────────────┼──────────────────┤
│              iterations │                1 │                0 │
├─────────────────────────┼──────────────────┼──────────────────┤
│                requests │               12 │                0 │
├─────────────────────────┼──────────────────┼──────────────────┤
│            test-scripts │               12 │                0 │
├─────────────────────────┼──────────────────┼──────────────────┤
│      prerequest-scripts │               12 │                0 │
├─────────────────────────┼──────────────────┼──────────────────┤
│              assertions │               21 │                4 │
├─────────────────────────┴──────────────────┴──────────────────┤
│ total run duration: 2.3s                                      │
├───────────────────────────────────────────────────────────────┤
│ total data received: 1.66kB (approx)                          │
├───────────────────────────────────────────────────────────────┤
│ average response time: 18ms [min: 3ms, max: 75ms, s.d.: 23ms] │
└───────────────────────────────────────────────────────────────┘

  #  failure          detail                                                            
                                                                                        
 1.  AssertionError   status 409                                                        
                      expected response to have status code 409 but got 201             
                      at assertion:0 in test-script                                     
                      inside "POST /api/buku — duplikat 409"                            
                                                                                        
 2.  AssertionError   code CONFLICT                                                     
                      expected undefined to deeply equal 'CONFLICT'                     
                      at assertion:1 in test-script                                     
                      inside "POST /api/buku — duplikat 409"                            
                                                                                        
 3.  AssertionError   judul sesuai                                                      
                      expected 'Buku 1797690767615' to deeply equal 'Buku               
                      1797690768733'                                                    
                      at assertion:1 in test-script                                     
                      inside "GET /api/buku/:id — detail"                               
                                                                                        
 4.  AssertionError   hasil ditemukan                                                   
                      expected +0 to be above +0                                        
                      at assertion:1 in test-script                                     
                      inside "GET /api/buku?judul= — case-insensitive" 