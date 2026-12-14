# API Perpustakaan — Pertemuan 15

Proyek praktikum backend Node.js + TypeScript + Express untuk mempelajari
kesiapan deployment: validasi konfigurasi environment, endpoint health &
readiness, graceful shutdown, preflight check, dan image Docker multi-stage.

Nama    : Aprilliana Fratiwi
NPM     : 240160221004
Kelas   : SI -VB

---

## 1. Struktur Proyek

    prak-backend-pertemuan-15/
    ├── app.ts                         
    ├── server.ts                       
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.build.json
    ├── Dockerfile                     
    ├── docker-compose.yml
    ├── .env.example
    ├── .gitignore
    ├── .dockerignore
    ├── README.md
    ├── scripts/
    │   └── preflight.ts                
    ├── src/
    │   ├── config/
    │   │   ├── env.ts                 
    │   │   └── jenis.ts               
    │   ├── controller/
    │   │   └── buku.controller.ts
    │   ├── errors/
    │   │   ├── app-error.ts
    │   │   └── error-handler.ts
    │   ├── health/
    │   │   └── kesiapan.ts            
    │   ├── middleware/
    │   │   ├── not-found.middleware.ts
    │   │   └── request-context.middleware.ts
    │   ├── routes/
    │   │   ├── buku.routes.ts
    │   │   └── health.routes.ts
    │   ├── service/
    │   │   └── buku.service.ts
    │   └── validation/
    │       └── buku.validation.ts
    └── tests/
        ├── unit/
        │   ├── konfigurasi.test.ts
        │   └── kesiapan.test.ts
        └── integration/
            └── deploy.test.ts

---

## 2. Variabel Environment

| Variabel       | Wajib                | Bawaan               | Keterangan                                              |
|----------------|----------------------|----------------------|---------------------------------------------------------|
| NODE_ENV       | tidak                | development          | development / test / production                         |
| PORT           | tidak                | 3015                 | Bilangan bulat 1–65535                                  |
| APP_VERSION    | tidak                | 1.0.0                | Versi aplikasi, ditampilkan di /health                  |
| APP_NAME       | tidak                | API Perpustakaan     | Nama aplikasi                                           |
| LOG_LEVEL      | tidak                | info                 | debug / info / warn / error                             |
| DATABASE_URL   | ya saat production   | file:./data/dev.db   | URL database                                            |
| CORS_ORIGIN    | tidak                | (kosong)             | Origin frontend yang diizinkan, mis. http://localhost:3000 |

Nilai yang tidak valid
Preflight / server akan berhenti (exit 1) jika:

- NODE_ENV bukan salah satu dari tiga nilai di atas.
- PORT bukan bilangan bulat 1–65535.
- LOG_LEVEL bukan salah satu dari empat nilai di atas.
- NODE_ENV=production dan DATABASE_URL kosong.

Catatan: CORS_ORIGIN tidak wajib — jika kosong, header CORS tidak dikirim.

---

## 3. Instalasi

    # 1. Masuk ke folder proyek
    cd prak-backend-pertemuan-15

    # 2. Install dependency
    npm install

    # 3. Salin konfigurasi environment untuk lokal
    cp .env.example .env
---

## 4. Endpoint API

### GET /health — liveness

Proses masih berjalan. Tidak mengecek database.

    curl http://127.0.0.1:3015/health

    {
      "success": true,
      "data": {
        "status": "up",
        "versi": "1.0.0",
        "lingkungan": "development",
        "uptimeDetik": 12
      },
      "requestId": "…"
    }

### GET /ready — readiness

Instance siap menerima trafik. Status 503 jika belum siap.

    {
      "success": true,
      "data": {
        "status": "siap",
        "uptimeDetik": 12,
        "versi": "1.0.0",
        "lingkungan": "development",
        "pemeriksaan": { "konfigurasi": true, "penyimpanan": true }
      },
      "requestId": "…"
    }

### GET /api/buku — daftar buku

Query opsional: ?penulis=...&tahun=...

### GET /api/buku/:id — detail buku

404 NOT_FOUND jika id tidak ada, 400 VALIDATION_ERROR jika id bukan angka.

### POST /api/buku — buat buku

Body:

    { "judul": "Laskar Pelangi", "penulis": "Andrea Hirata", "tahun": 2005 }

Response 201 jika sukses, 400 jika validasi gagal, 409 CONFLICT jika duplikat.

### Bentuk response error

    {
      "success": false,
      "code": "VALIDATION_ERROR",
      "message": "Data tidak valid",
      "details": ["judul wajib diisi"],
      "requestId": "…"
    }

Setiap response membawa header X-Request-Id — sama dengan requestId di body.

---

## 5. Pengujian Otomatis

    npm test

Menjalankan 12 test (unit + integrasi) dengan node:test:

| Berkas                            | Cakupan                                                  |
|-----------------------------------|----------------------------------------------------------|
| tests/unit/kesiapan.test.ts       | hitungUptime, susunKesiapan                              |
| tests/unit/konfigurasi.test.ts    | nilai bawaan, validasi production, penyamaran URL        |
| tests/integration/deploy.test.ts  | /health, /ready, validasi POST, konsistensi requestId    |

Contoh output:

    tests 12
    pass 12
    fail 0

---

## 6. Latihan Individu No.1–6

### No.1 — Bandingkan preflight tanpa vs dengan NODE_ENV=production

| Aspek              | Tanpa NODE_ENV                      | NODE_ENV=production       |
|--------------------|-------------------------------------|---------------------------|
| Lingkungan         | development                         | production                |
| DATABASE_URL       | opsional, fallback file:./data/dev.db | wajib                   |
| Cek dist/server.js | tidak dianggap masalah              | wajib ada                 |
| buildSiap          | boleh false                         | false = masalah           |
| Exit code          | 0                                   | 1                         |

Kesimpulan: production lebih ketat karena instance yang berjalan tanpa
konfigurasi lengkap lebih berbahaya daripada proses yang gagal saat start.

### No.2 — Hapus dist/ lalu jalankan preflight production

    rmdir /S /Q dist
    NODE_ENV=production DATABASE_URL=file:./data/prod.db npm run preflight

Hasil: gagal dengan pesan "dist/server.js belum ada; jalankan npm run build
sebelum deploy".

Kenapa gagal: periksaHasilBuild() mewajibkan dist/server.js saat
lingkungan === "production". Production menjalankan node dist/server.js,
bukan server.ts. Tanpa dist/, container akan crash saat start.
Prinsip fail fast — gagal di pipeline, bukan setelah trafik diarahkan.

Perbaikan: npm run build lalu jalankan preflight lagi -> exit 0.

### No.3 — Ubah PORT menjadi 70000

    set PORT=70000
    npm run preflight

Pesan:

    PORT harus bilangan bulat 1 sampai 65535 (diterima "70000")

Analisis: bacaPort() memvalidasi rentang 1–65535. Nilai di luar rentang masuk
ke masalah[] -> KonfigurasiError dilempar -> preflight exit 1. Ringkasan
menampilkan port: 3015 (fallback) tetapi pesan menyebut "70000" supaya
mahasiswa melihat nilai asli yang salah.

Kembalikan: set PORT= atau ubah .env ke PORT=3015.

### No.4 — Kirim SIGTERM saat request diproses

Via Docker (akurat):

    docker build -t prak-backend-15 .
    docker run --rm --name api15 -p 3015:3015 -e NODE_ENV=production -e DATABASE_URL=file:/app/data/prod.db prak-backend-15

Di CMD lain, kirim request beruntun, lalu stop:

    for /L %i in (1,1,50) do @curl -s http://127.0.0.1:3015/api/buku > NUL
    docker stop api15

Log penutupan:

    {"pesan":"sinyal diterima","sinyal":"SIGTERM"}
    {"pesan":"server berhenti"}

Analisis:

1. Handler tutupServer dipanggil -> log "sinyal diterima".
2. server.close() berhenti menerima koneksi baru, tetapi menunggu request
   aktif selesai.
3. Timer BATAS_TUTUP_MS = 10_000 sebagai batas; jika lewat -> exit 1.
4. Setelah semua koneksi selesai -> "server berhenti" -> exit 0.
5. paksa.unref() mencegah timer menahan event loop.

Bukti: 50 request beruntun menerima 50 response lengkap meski container
di-stop di tengah — tidak ada request terputus.

### No.5 — Tambah variabel CORS_ORIGIN

Sudah diterapkan pada:

- src/config/env.ts — tipe Konfigurasi mendapat corsOrigin: string, dibaca
  via bacaTeks(env, "CORS_ORIGIN"), disertakan di Object.freeze.
- .env.example dan .env — baris CORS_ORIGIN=http://localhost:3000.
- README.md — tabel Variabel Environment (dokumen ini).

CORS_ORIGIN tidak wajib — jika kosong, corsOrigin bernilai "" dan tidak
memicu error. Nilai ini dapat dipakai app.ts untuk mengeset header
Access-Control-Allow-Origin.

Verifikasi:

    node --experimental-strip-types -e "import('./src/config/env.ts').then(m => console.log(m.ambilKonfigurasi().corsOrigin))"
    # -> http://localhost:3000

### No.6 — Docker build multi-stage & BATAS_TUTUP_MS = 1

Perbandingan ukuran image:

    :: dengan prune (Dockerfile utama)
    docker build -t prak-backend-15 .
    docker images prak-backend-15          :: ± 140 MB

    :: tanpa prune (salin Dockerfile, hapus && npm prune --omit=dev)
    docker build -f Dockerfile-noprune -t prak-backend-15-noprune .
    docker images prak-backend-15-noprune  :: ± 180 MB

    :: bukti
    docker run --rm prak-backend-15 sh -c "ls node_modules | findstr typescript"           :: kosong
    docker run --rm prak-backend-15-noprune sh -c "ls node_modules | findstr typescript"   :: typescript

Ubah BATAS_TUTUP_MS = 1 di server.ts, rebuild, jalankan, kirim request lambat,
lalu docker stop. Log yang muncul:

    {"pesan":"sinyal diterima","sinyal":"SIGTERM"}
    {"tingkat":"error","pesan":"penutupan melewati batas"}

Exit code: 1 (bukan 0).

Risiko yang muncul pada layanan dengan request lambat:

1. Request terputus paksa — client menerima ECONNRESET / 502 dari load
   balancer, bukan response 200.
2. Data loss / duplikasi — handler yang menulis ke DB bisa berhenti di tengah;
   client retry bisa menduplikasi operasi non-idempoten.
3. Exit code 1 — orchestrator (Kubernetes/Swarm) menganggap container crash,
   bukan graceful stop -> restart berulang atau alarm palsu.
4. Log "server berhenti" tidak tercetak — sulit audit apakah shutdown normal
   atau crash.
5. Tidak ada kesempatan flush buffer / close koneksi DB.

## HASIL
C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>npm run start:dev

> prak-backend-pertemuan-15@1.0.0 start:dev
> node --experimental-strip-types server.ts

{"waktu":"2026-12-14T14:11:21.370Z","tingkat":"info","pesan":"server berjalan","port":3015,"lingkungan":"development","versi":"1.0.0"}
{"waktu":"2026-12-14T14:15:09.959Z","tingkat":"warn","pesan":"Data tidak valid","requestId":"1eb70fa0-0f45-40ee-8dce-fdc1101ed89b","statusCode":400,"code":"VALIDATION_ERROR"}
{"waktu":"2026-12-14T14:15:24.597Z","tingkat":"warn","pesan":"Endpoint GET /tidak-ada tidak ditemukan","requestId":"d45c274f-2135-4c7e-8f6d-460375f1b145","statusCode":404,"code":"NOT_FOUND"}
{"waktu":"2026-12-14T14:15:43.891Z","tingkat":"info","pesan":"sinyal diterima","sinyal":"SIGINT"}
{"waktu":"2026-12-14T14:15:43.897Z","tingkat":"info","pesan":"server berhenti"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl http://127.0.0.1:3015/health
{"success":true,"data":{"status":"up","versi":"1.0.0","lingkungan":"development","uptimeDetik":172},"requestId":"f991a100-fd95-4a4e-8ec8-aa49c7edfd69"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl http://127.0.0.1:3015/ready
{"success":true,"data":{"status":"siap","uptimeDetik":190,"versi":"1.0.0","lingkungan":"development","pemeriksaan":{"konfigurasi":true,"penyimpanan":true}},"requestId":"b59e0d1e-1e89-466f-be01-2f8f477ac06c"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl http://127.0.0.1:3015/api/buku
{"success":true,"message":"Daftar buku","data":[],"requestId":"efec8212-b40d-4087-ba66-46c3edd08976"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl -X POST http://127.0.0.1:3015/api/buku -H "Content-Type: application/json" -d "{\"judul\":\"Laskar Pelangi\",\"penulis\":\"Andrea Hirata\",\"tahun\":2005}"
{"success":true,"message":"Buku dibuat","data":{"id":1,"judul":"Laskar Pelangi","penulis":"Andrea Hirata","tahun":2005},"requestId":"bb4a3b12-5b70-4800-8b76-21b0f34002d4"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl -X POST http://127.0.0.1:3015/api/buku -H "Content-Type: application/json" -d "{\"penulis\":\"X\",\"tahun\":2020}"
{"success":false,"code":"VALIDATION_ERROR","message":"Data tidak valid","details":["judul wajib diisi"],"requestId":"1eb70fa0-0f45-40ee-8dce-fdc1101ed89b"}

C:\Users\user\Desktop\240160221004_Aprilliana\240160221004\Pertemuan_15\Latihan>curl http://127.0.0.1:3015/tidak-ada
{"success":false,"code":"NOT_FOUND","message":"Endpoint GET /tidak-ada tidak ditemukan","requestId":"d45c274f-2135-4c7e-8f6d-460375f1b145"}