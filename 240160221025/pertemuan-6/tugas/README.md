Nama : Muhamad Kurnia
NPM : 240160221025

# Tugas 4 — REST Endpoint dengan Express.js & Prisma ORM

Aplikasi REST API untuk resource **Buku** yang dibangun menggunakan **Express.js** dan terintegrasi dengan database melalui **Prisma ORM**. Project ini merupakan pengembangan dari Tugas 3, di mana data in-memory digantikan dengan database sungguhan (SQLite).

## 📁 Struktur Project

```text
tugas-4-prisma/
├── prisma/
│   └── schema.prisma      # Definisi model & koneksi database
├── lib/
│   └── prisma.js          # Inisialisasi Prisma Client
├── controllers/
│   └── buku.controller.js # Logika endpoint, query Prisma & validasi
├── routes/
│   └── buku.routes.js     # Daftar rute API
├── middlewares/
│   ├── logger.js
│   ├── notFound.js
│   └── errorHandler.js
├── app.js                 # Konfigurasi Express
├── server.js              # Entry point server
├── .env                   # Variabel environment (rahasia)
├── .env.example           # Template variabel environment
├── package.json
└── README.md
```

## 🚀 Langkah Instalasi

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variable**
   Salin file `.env.example` menjadi `.env`.
   ```bash
   cp .env.example .env
   ```
   *Pastikan `DATABASE_URL` di `.env` sudah benar (default: `file:./dev.db`).*

3. **Jalankan Migration**
   Perintah ini akan membuat file database SQLite (`dev.db`), membuat tabel `Buku`, dan otomatis menjalankan `prisma generate`.
   ```bash
   npx prisma migrate dev --name init
   ```

4. **Jalankan Server**
   ```bash
   npm start
   ```
   Server akan berjalan di `http://localhost:3000`.

## 🔗 Daftar Endpoint

| Method | Endpoint        | Keterangan                               |
|--------|-----------------|------------------------------------------|
| GET    | `/buku`         | Ambil semua buku (mendukung query `?q=`) |
| GET    | `/buku/:id`     | Ambil detail buku berdasarkan ID         |
| POST   | `/buku`         | Tambah buku baru (dengan validasi)       |
| PATCH  | `/buku/:id`     | Ubah sebagian data buku (dengan validasi)|
| DELETE | `/buku/:id`     | Hapus buku berdasarkan ID                |

## 📬 Contoh Request

**1. GET Daftar Buku (Collection)**
```bash
curl http://localhost:3000/buku

#hasil
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"success","total":0,"data":[]}
RawContent        : HTTP/1.1 200 OK
                    Connection: keep-alive
                    Keep-Alive: timeout=5
                    Content-Length: 40
                    Content-Type: application/json; charset=utf-8
                    Date: Tue, 17 Nov 2026 04:19:24 GMT
                    ETag: W/"28-8Wp9Z6nhjhNqHigmHaF7...
Forms             : {}
Headers           : {[Connection, keep-alive], [Keep-Alive, timeout=5], [Content-Length, 40], [Content-Type, 
                    application/json; charset=utf-8]...}
Images            : {}
InputFields       : {}
Links             : {}
ParsedHtml        : mshtml.HTMLDocumentClass
RawContentLength  : 40
```

**2. GET Daftar Buku dengan Query Parameter**
```bash
curl "http://localhost:3000/buku?q=prisma"

#hasil
StatusCode        : 200
StatusDescription : OK
Content           : {"status":"success","total":0,"data":[]}
RawContent        : HTTP/1.1 200 OK
                    Connection: keep-alive
                    Keep-Alive: timeout=5
                    Content-Length: 40
                    Content-Type: application/json; charset=utf-8
                    Date: Tue, 17 Nov 2026 04:21:11 GMT
                    ETag: W/"28-8Wp9Z6nhjhNqHigmHaF7...
Forms             : {}
Headers           : {[Connection, keep-alive], [Keep-Alive, timeout=5], [Content-Length, 40], [Content-Type, 
                    application/json; charset=utf-8]...}
Images            : {}
InputFields       : {}
Links             : {}
ParsedHtml        : mshtml.HTMLDocumentClass
RawContentLength  : 40

```

**3. GET Detail Buku**
```bash
curl http://localhost:3000/buku/1

#hasil
{"status":"success","data":{"id":1,"judul":"Belajar Node.js","penulis":"Andi","createdAt":"2026-11-17T04:27:12.272Z","updatedAt":"2026-11-17T04:27:12.272Z"}}
```

**4. POST Tambah Buku (Valid)**
```bash
curl -X POST http://localhost:3000/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Belajar Prisma","penulis":"Kurnia"}'

  #hasil
  {"status":"success","data":{"id":5,"judul":"Belajar Prisma","penulis":"Kurnia","createdAt":"2026-11-17T04:31:10.966Z","updatedAt":"2026-11-17T04:31:10.966Z"}}
```

**5. POST Tambah Buku (Invalid - Gagal Validasi)**
```bash
curl -X POST http://localhost:3000/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"","penulis":"Kurnia"}'

  #hasil
  {
    "status":  "success",
    "data":  {
                 "id":  7,
                 "judul":  "Belajar Prisma",
                 "penulis":  "Kurnia",
                 "createdAt":  "2026-11-17T04:35:22.849Z",
                 "updatedAt":  "2026-11-17T04:35:22.849Z"
             }
}
```

**6. PATCH Ubah Judul Buku**
```bash
curl -X PATCH http://localhost:3000/buku/1 \
  -H "Content-Type: application/json" \
  -d '{"judul":"Prisma Lanjut"}'

  #hasil
  {
    "status":  "success",
    "data":  {
                 "id":  7,
                 "judul":  "Belajar Prisma",
                 "penulis":  "Kurnia",
                 "createdAt":  "2026-11-17T04:35:22.849Z",
                 "updatedAt":  "2026-11-17T04:35:22.849Z"
             }
}
```

**7. DELETE Hapus Buku**
```bash
curl -X DELETE http://localhost:3000/buku/1

#hasil
{"status":"success","message":"Buku berhasil dihapus"}
```

## 🧪 Hasil Pengujian

| No | Request | Status | Hasil / Response |
|----|---------|--------|------------------|
| 1 | GET `/buku` | `200 OK` | Menampilkan array buku dari database. |
| 2 | GET `/buku/1` | `200 OK` | Menampilkan objek buku dengan ID 1. |
| 3 | GET `/buku/999` | `404 Not Found` | `{"status":"error","message":"Buku tidak ditemukan"}` |
| 4 | GET `/buku/abc` | `400 Bad Request` | `{"status":"error","message":"ID harus berupa angka"}` |
| 5 | POST `/buku` (valid) | `201 Created` | Buku baru berhasil ditambahkan ke database. |
| 6 | POST `/buku` (judul kosong) | `400 Bad Request` | `{"status":"error","message":"Field 'judul' wajib diisi..."}` |
| 7 | PATCH `/buku/1` (valid) | `200 OK` | Data buku dengan ID 1 berhasil diubah. |
| 8 | PATCH `/buku/1` (kosong) | `400 Bad Request` | `{"status":"error","message":"Minimal kirim 'judul' atau 'penulis'..."}` |
| 9 | DELETE `/buku/1` | `200 OK` | Buku dengan ID 1 berhasil dihapus. |
| 10 | DELETE `/buku/1` (ulang) | `404 Not Found` | `{"status":"error","message":"Buku tidak ditemukan"}` |

---
**Author:** Muhamad Kurnia (240160221025)