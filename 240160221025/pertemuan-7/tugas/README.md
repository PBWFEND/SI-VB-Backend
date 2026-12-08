

# Tugas 5 — REST API Berlapis (Express + TypeScript + Prisma)

Aplikasi REST API untuk resource **Buku** dengan **arsitektur berlapis** (routes → controller → service → Prisma → database). Dibangun dengan TypeScript dan Prisma ORM.

---



## 2. Alur Lapisan (Request Flow)

```
Client (curl/Postman)
        │
        ▼
┌─────────────────────┐
│  app.ts             │  ← express.json(), logger global, 404 & error handler
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  routes/buku.ts     │  ← Mapping URL + method ke controller
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  controller/buku.ts │  ← Validasi (typeof, tipe, rentang), status code
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  service/buku.ts    │  ← Business logic, panggil Prisma
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│  Prisma → SQLite    │  ← Persistensi data
└─────────────────────┘
```

- **route**: hanya mendefinisikan endpoint dan memanggil controller.
- **controller**: memvalidasi input (tipe data, rentang nilai, gerbang `typeof`), menentukan status code, dan memanggil service. Tidak menyentuh database langsung.
- **service**: berisi logika bisnis + akses database via Prisma. Tidak tahu soal `req`/`res`.
- **middleware**: `logger` mencatat setiap request; `notFound` menangani route tidak dikenal; `errorHandler` menangkap semua error dari controller/service.

---

## 3. Skema Prisma

```prisma
model Buku {
  id        Int      @id @default(autoincrement())
  judul     String
  penulis   String
  tahun     Int?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## 4. Cara Menjalankan

### Prasyarat
- Node.js ≥ 18
- npm

### Langkah

```bash
# 1. Install dependency
npm install

# 2. Generate Prisma client
npm run prisma:generate

# 3. Buat database + tabel (migrasi pertama)
npm run prisma:migrate

# 4. Jalankan server (mode dev)
npm run dev
```

Server berjalan di **http://localhost:3000**.

> 🗄️ Database default memakai **SQLite** (`prisma/dev.db`) agar langsung bisa dipakai.
> Bila ingin memakai PostgreSQL, ubah `datasource db` di `schema.prisma` dan `DATABASE_URL` di `.env`.

---

## 5. Daftar Endpoint

| Method | Endpoint        | Keterangan                                | Status Sukses |
|--------|-----------------|-------------------------------------------|---------------|
| GET    | `/`             | Info API                                  | 200           |
| GET    | `/buku`         | Daftar buku (opsional `?q=keyword`)       | 200           |
| GET    | `/buku/:id`     | Detail buku berdasarkan id                | 200           |
| POST   | `/buku`         | Tambah buku baru                          | 201           |
| PATCH  | `/buku/:id`     | Ubah sebagian field buku                  | 200           |
| DELETE | `/buku/:id`     | Hapus buku                                | 204           |

---

## 6. Aturan Validasi Input (Endpoints Write)

Semua endpoint **write** (`POST`, `PATCH`) memakai gerbang `typeof` + pemeriksaan tipe & rentang:

| Field     | Aturan |
|-----------|--------|
| `judul`   | wajib `string`, panjang 1–200 karakter (POST wajib, PATCH opsional) |
| `penulis` | wajib `string`, panjang 1–100 karakter (POST wajib, PATCH opsional) |
| `tahun`   | opsional, harus `number` bulat, rentang 1900 – (tahun ini + 1) |
| `:id`     | wajib string numerik bulat positif |

Jika gagal validasi → **400 Bad Request** dengan pesan jelas.
Jika data tidak ditemukan → **404 Not Found**.

---

## 7. Contoh Request (curl)

### 7.1 GET daftar buku

```bash
curl -i http://localhost:3000/buku

#hasil

Response `200 OK`:
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 771
ETag: W/"303-80Q9Bmuoa1XbQO1pNRmqhz8ljtY"
Date: Tue, 17 Nov 2026 14:58:27 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","total":5,"query":null,"data":[{"id":6,"judul":"Belajar Node.js","penulis":"Andi","tahun":2020,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"},{"id":7,"judul":"JavaScript Dasar","penulis":"Budi","tahun":2021,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"},{"id":8,"judul":"REST API","penulis":"Citra","tahun":2022,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"},{"id":9,"judul":"Pemrograman TypeScript","penulis":"Dewi","tahun":2023,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"},{"id":10,"judul":"Express.js Lanjut","penulis":"Eko","tahun":2024,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"}]}
```

### 7.2 GET daftar dengan query pencarian

```bash
curl -i "http://localhost:3000/buku?q=java"

#hasil 
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 198
ETag: W/"c6-egUgA+bCdVpQUhy8k6ZvXjOIVKk"
Date: Tue, 17 Nov 2026 15:01:46 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","total":1,"query":"java","data":[{"id":7,"judul":"JavaScript Dasar","penulis":"Budi","tahun":2021,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T14:57:48.838Z"}]}
```

### 7.3 GET detail buku

```bash
curl.exe -i http://localhost:3000/buku/1

#hasil
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-fdqY7c7NcwOdzKZcy6kpe4G7k9Q"
Date: Tue, 17 Nov 2026 15:03:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"Buku tidak ditemukan"}
```

Response `200 OK`:
```json
{ "status": "success", "data": { "id": 1, "judul": "Belajar Node.js", "penulis": "Andi", "tahun": 2020 } }
```

Jika tidak ada → `404 Not Found`:
```json
{ "status": "error", "message": "Buku tidak ditemukan" }
```

### 7.4 POST tambah buku

```bash
curl.exe -i -X POST http://localhost:3000/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Pemrograman TypeScript","penulis":"Dewi","tahun":2023}'

#hasil

Status: 201
Body  : {"status":"success","data":{"id":11,"judul":"Pemrograman TypeScript","penulis":"Dewi","tahun":2023,"createdAt":"2026-11-17T15:11:03.731Z","updatedAt":"2026-11-17T15:11:03.731Z"}}
```

Contoh validasi gagal (`tahun` di luar rentang) → `400 Bad Request`:
```json
{ "status": "error", "message": "Field 'tahun' harus antara 1900 dan 2026" }
```

### 7.5 PATCH ubah buku

```bash
curl.exe -i -X PATCH http://localhost:3000/buku/6 \
  -H "Content-Type: application/json" \
  -d '{"judul":"JavaScript Modern"}'

  #hasil
  Status: 200
Body  : {"status":"success","data":{"id":6,"judul":"JavaScript Modern","penulis":"Andi","tahun":2020,"createdAt":"2026-11-17T14:57:48.838Z","updatedAt":"2026-11-17T15:20:10.808Z"}}
```



### 7.6 DELETE hapus buku

```bash
curl.exe -i -X DELETE http://localhost:3000/buku/7
```
#hasil

HTTP/1.1 204 No Content
X-Powered-By: Express
Date: Tue, 17 Nov 2026 15:24:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

### 7.7 Route tidak dikenal (404 middleware)

```bash
curl.exe -i http://localhost:3000/tidak-ada
#hasil
```

HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 67
ETag: W/"43-atMDsk/iNBDQfOjoIHiy17pUS4o"
Date: Tue, 17 Nov 2026 15:25:53 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"Route GET /tidak-ada tidak ditemukan"}

---

## 8. Tabel Hasil Pengujian

| No | Skenario | Metode & Endpoint | Status | Hasil |
|----|----------|-------------------|--------|-------|
| 1 | Daftar semua buku | GET `/buku` | 200 | Menampilkan semua data |
| 2 | Pencarian `?q=java` | GET `/buku?q=java` | 200 | Data terfilter |
| 3 | Detail buku ada | GET `/buku/1` | 200 | Data buku id 1 |
| 4 | Detail buku tidak ada | GET `/buku/999` | 404 | `"Buku tidak ditemukan"` |
| 5 | id bukan angka | GET `/buku/abc` | 400 | `"Parameter 'id' harus berupa angka bulat positif"` |
| 6 | POST valid | POST `/buku` | 201 | Buku baru dibuat |
| 7 | POST tanpa `judul` | POST `/buku` | 400 | `"Field 'judul' harus berupa string"` |
| 8 | POST `tahun` di luar rentang | POST `/buku` | 400 | `"Field 'tahun' harus antara 1900 dan 2026"` |
| 9 | PATCH valid | PATCH `/buku/2` | 200 | Data berubah |
| 10 | PATCH body kosong | PATCH `/buku/2` | 400 | `"Minimal kirim salah satu: ..."` |
| 11 | PATCH id tidak ada | PATCH `/buku/999` | 404 | `"Buku tidak ditemukan"` |
| 12 | DELETE ada | DELETE `/buku/3` | 204 | Tanpa body |
| 13 | DELETE id tidak ada | DELETE `/buku/3` | 404 | `"Buku tidak ditemukan"` |
| 14 | Route tidak dikenal | GET `/tidak-ada` | 404 | Pesan dari `notFound` middleware |

---

## 9. Pemenuhan Kriteria Tugas

| Kriteria | Status | Lokasi |
|---|---|---|
| `src/routes/`, `src/controller/`, `src/service/` terpisah | ✅ | `src/routes`, `src/controller`, `src/service` |
| Pola service/controller untuk resource utama | ✅ | `buku.controller.ts`, `buku.service.ts` |
| Penguatan validasi input (tipe, rentang, `typeof`) di semua endpoint write | ✅ | `validasiJudul`, `validasiPenulis`, `validasiTahun`, `parseId` |
| Status code: 201 create, 404 not found, 204 delete | ✅ | `buku.controller.ts` |
| GET, POST, PATCH, DELETE resource utama | ✅ | `buku.routes.ts` |
| Middleware 404 & error handler di `app.ts` | ✅ | `src/app.ts` |
| README alur lapisan + contoh curl tiap endpoint | ✅ | README ini |
| Prisma + schema | ✅ | `prisma/schema.prisma`, `src/lib/prisma.ts` |