================================================================================
                    PRAKTIKUM BACKEND — PERTEMUAN 14
                  LATIHAN INDIVIDU: DOKUMENTASI OPENAPI
================================================================================

Nama    : Apriliana Fratiwi
NPM     : 240160221004
Kelas   : SI-VB

================================================================================


1. DESKRIPSI PROYEK
--------------------------------------------------------------------------------

Proyek ini adalah API Perpustakaan sederhana berbasis Express.js dan TypeScript
yang mendemonstrasikan:

- Dokumen OpenAPI 3.1 sebagai satu sumber kebenaran (single source of truth)
- Penampil dokumentasi HTML tanpa dependency tambahan (bukan Swagger UI)
- Client integrasi yang membaca kontrak OpenAPI dan memvalidasi response
- Test unit dan integrasi untuk memverifikasi dokumen dan endpoint

Proyek ini merupakan bagian dari Latihan Individu Pertemuan 14 dengan 6 instruksi
dosen yang diterapkan.

2. STRUKTUR PROYEK
--------------------------------------------------------------------------------

Latihan-pertemuan-14/
├── package.json
├── tsconfig.json
├── .env
├── app.ts
├── server.ts
├── client.ts
├── src/
│   ├── errors/
│   │   ├── app-error.ts
│   │   └── error-handler.ts
│   ├── middleware/
│   │   ├── request-context.middleware.ts
│   │   └── not-found.middleware.ts
│   ├── routes/
│   │   ├── buku.routes.ts
│   │   └── docs.routes.ts
│   ├── controller/
│   │   └── buku.controller.ts
│   ├── service/
│   │   └── buku.service.ts
│   ├── validation/
│   │   └── buku.validation.ts
│   └── docs/
│       ├── skema.ts
│       ├── openapi.ts
│       └── halaman.ts
└── tests/
    ├── unit/
    │   └── dokumen.test.ts
    └── integration/
        └── integrasi.test.ts

3. CARA MENJALANKAN
--------------------------------------------------------------------------------

Latihan ini membutuhkan 2 terminal yang berjalan bersamaan.

Terminal 1 — Jalankan Server:

    npm start

Output yang diharapkan:

    server berjalan pada http://localhost:3014
    dokumentasi tersedia pada http://localhost:3014/docs

JANGAN TUTUP TERMINAL INI. Biarkan server tetap berjalan.

Akses di Browser:

    http://localhost:3014/health        
    http://localhost:3014/docs          
    http://localhost:3014/openapi.json  
Terminal 2 — Jalankan Client atau Test:

Buka CMD baru, masuk ke folder proyek:

    cd C:\path\ke\prak-backend-pertemuan-14

Kemudian jalankan salah satu:

    npm run client      
    npm test            
    npm run typecheck   


4. ENDPOINT API
--------------------------------------------------------------------------------

| Method | Path              | Deskripsi                   | Status                  |
|--------|-------------------|-----------------------------|-------------------------|
| GET    | /health           | Cek kesehatan aplikasi      | Diimplementasikan       |
| GET    | /api/buku         | Daftar buku (dengan filter) | Diimplementasikan       |
| POST   | /api/buku         | Buat buku baru              | Diimplementasikan       |
| GET    | /api/buku/{id}    | Detail satu buku            | Diimplementasikan       |
| DELETE | /api/buku/{id}    | Hapus buku                  | HANYA TERDOKUMENTASI    |
| GET    | /openapi.json     | Dokumen OpenAPI             | Diimplementasikan       |
| GET    | /docs             | Halaman dokumentasi HTML    | Diimplementasikan       |

Cara:
1. Jalankan server: npm start (Terminal 1)
2. Jalankan client: npm run client (Terminal 2) -> catat output Langkah 4
3. JANGAN restart server
4. Jalankan lagi: npm run client -> bandingkan Langkah 4

5. PENGUJIAN
--------------------------------------------------------------------------------

Persiapan:
1. Terminal 1: npm start 
2. Terminal 2: masuk ke folder proyek


Uji Instruksi 1 — Field penerbit:

    curl -X POST http://localhost:3014/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Buku A\",\"penulis\":\"Penulis A\",\"penerbit\":\"Gramedia\",\"stok\":3}"

    Response 201 memuat "penerbit":"Gramedia".
    Invoke-RestMethod -Uri "http://localhost:3014/api/buku" -Method Post -ContentType "application/json" -Body '{"judul":"Buku A","penulis":"Penulis A","penerbit":"Gramedia","stok":3}'


Uji Instruksi 2 — Status 429:

Buka browser: http://localhost:3014/openapi.json
Tekan Ctrl+F, cari "429".

Ada entri "429" pada response POST /api/buku.


Uji Instruksi 3 — INTERNAL vs VALIDATION_ERROR:

Langkah 1 — Kirim request tidak valid:

    curl -X POST http://localhost:3014/api/buku -H "Content-Type: application/json" -d "{\"penulis\":\"Robert Martin\"}"

    Response 400 dengan "code":"VALIDATION_ERROR".

Langkah 2 — Jalankan client:

    npm run client

    1. Kontrak: OpenAPI 3.1.0, 5 path
    2. Kesehatan: status 200
    3. Buat buku: status 201
    4. Daftar buku: status 200
    5. Detail buku: status 200
    client gagal: Response tidak sesuai dengan skema ResponsError


Uji Instruksi 4 — maxLength 50:

    npm test

    BukuBaru menolak judul lebih dari 50 karakter (Instruksi 4) ... ok

Uji Instruksi 5 — Client Dua Kali:

Eksekusi 1:

    npm run client

Catat Langkah 4 (jumlah buku = N).

Eksekusi 2 (tanpa restart server):

    npm run client

Kesimpulan: Client mengonsumsi state server.


Uji Instruksi 6 — DELETE Terdokumentasi:

Langkah 1 — Cek dokumentasi:
Buka http://localhost:3014/docs -> cari "DELETE /api/buku/{id}".

Langkah 2 — Buktikan belum diimplementasikan:

    curl -X DELETE http://localhost:3014/api/buku/1

    Response 404 dengan pesan "Endpoint DELETE /api/buku/1 tidak ditemukan".

Langkah 3 — Test:

    npm test

    Dokumen memiliki endpoint DELETE /api/buku/{id} (Instruksi 6) ... ok
    GET /docs menampilkan endpoint DELETE (Instruksi 6) ... ok

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>npm start

> prak-backend-pertemuan-14@1.0.0 start
> node --experimental-strip-types server.ts

server berjalan pada http://localhost:3014
dokumentasi tersedia pada http://localhost:3014/docs

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>curl -X POST http://localhost:3014/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Buku A\",\"penulis\":\"Penulis A\",\"penerbit\":\"Gramedia\",\"stok\":3}"
{"success":true,"message":"Buku dibuat","data":{"id":1,"judul":"Buku A","penulis":"Penulis A","penerbit":"Gramedia","stok":3},"requestId":"98770b21-e2a9-41ea-9045-e8f606c5dc07"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>curl -X POST http://localhost:3014/api/buku -H "Content-Type: application/json" -d "{\"penulis\":\"Robert Martin\"}"
{"success":false,"code":"VALIDATION_ERROR","message":"Data tidak valid","details":["judul wajib diisi"],"requestId":"e0b09a40-adeb-485e-9623-1a51f054e59b"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>npm run client

> prak-backend-pertemuan-14@1.0.0 client
> node --experimental-strip-types client.ts

1. Kontrak: OpenAPI 3.1.0, 5 path
2. Kesehatan: status 200
3. Buat buku: status 201
4. Daftar buku: status 200
5. Detail buku: status 200
client gagal: Response tidak sesuai dengan skema ResponsError

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>curl -X POST http://localhost:3014/api/buku -H "Content-Type: application/json" -d "{\"penulis\":\"Robert Martin\"}"
{"success":false,"code":"VALIDATION_ERROR","message":"Data tidak valid","details":["judul wajib diisi"],"requestId":"037a66a9-7afa-408d-8052-543d084943ed"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>npm test

> prak-backend-pertemuan-14@1.0.0 test
> node --experimental-strip-types --test tests/unit/dokumen.test.ts tests/integration/integrasi.test.ts

✔ POST /api/buku tanpa judul tetap mengembalikan VALIDATION_ERROR di server (Instruksi 3) (438.738828ms)
✔ GET /docs menampilkan endpoint DELETE (Instruksi 6) (85.006625ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 4259.031095

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>curl -X DELETE http://localhost:3014/api/buku/1
{"success":false,"code":"NOT_FOUND","message":"Endpoint DELETE /api/buku/1 tidak ditemukan","requestId":"f817f70a-adf4-4bb9-a738-c6d40d74a45f"}
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_14\Latihan>npm test

> prak-backend-pertemuan-14@1.0.0 test
> node --experimental-strip-types --test tests/unit/dokumen.test.ts tests/integration/integrasi.test.ts

✔ POST /api/buku tanpa judul tetap mengembalikan VALIDATION_ERROR di server (Instruksi 3) (214.408955ms)
✔ GET /docs menampilkan endpoint DELETE (Instruksi 6) (32.978652ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1159.340052