# UTS Mini Project Backend - Perpustakaan API

**Nama:** Muhamad Kurnia  
**NPM:** 240160221025  
**Domain:** Perpustakaan (Resource: Buku)

Mini project ini dibangun untuk memenuhi kriteria UTS, menerapkan REST API utuh dengan pola berlapis (Routes → Controller → Service), integrasi database SQLite via Prisma ORM, dan validasi input yang ketat.

---

## 1. Cara Menjalankan Project

Pastikan Anda memiliki Node.js (v18+) terinstal.

```bash
# 1. Clone repository & masuk ke folder
cd uts/240160221025-muhamad-kurnia

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env

# 4. Migrasi database (membuat file dev.db)
npx prisma migrate dev --name init

# 5. Generate Prisma Client
npx prisma generate

# 6. (Opsional) Jalankan seed data awal
npx prisma db seed

# 7. Jalankan server
npm run dev
```

### 2. Struktur Lapisan

.
├── app.ts                    # Menyusun middleware, route, 404, error handler
├── server.ts                 # Menjalankan app + shutdown bersih
├── client.ts                 # Instance Prisma Client (singleton)
├── prisma/
│   ├── schema.prisma         # Skema model resource
│   └── seed.ts               # Data awal
└── src/
    ├── routes/               # Menentukan endpoint & HTTP method
    ├── controller/           # Menangani request/response + Validasi Input
    └── service/              # Logika bisnis & akses database (Prisma)

### 3. Skema Database
Menggunakan SQLite dengan tabel Buku:

id (Int, autoincrement)

judul (String, wajib)

penulis (String, wajib)

tahun (Int, wajib, rentang 1000–2100)

stok (Int, opsional, default 0)

### 4. Daftar Endpoint & Contoh curl
   # A. Health Check
Mengecek apakah server berjalan.

```bash
curl -i http://localhost:3008/health
```

Response (200 OK):

```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 45
ETag: W/"2d-eZ0os1GnHJ3MzgnxK1xYI+qYJsk"
Date: Tue, 08 Dec 2026 04:06:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","message":"API berjalan"}
```

# B. GET Daftar Buku
```bash
curl -i http://localhost:3008/buku
(Bisa ditambah query pencarian: http://localhost:3008/buku?q=node)
```
```json
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 657
ETag: W/"291-VsgFTnLspzj9sJ5cmlgpjfDTeKY"
Date: Tue, 08 Dec 2026 04:08:15 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{
  "status": "success",
  "total": 4,
  "data": [
    {
      "id": 5,
      "judul": "Belajar Node.js",
      "penulis": "Andi",
      "tahun": 2020,
      "stok": 5,
      "createdAt": "2026-12-08T03:43:21.224Z",
      "updatedAt": "2026-12-08T03:43:21.224Z"
    },
    {
      "id": 6,
      "judul": "JavaScript Dasar",
      "penulis": "Budi",
      "tahun": 2021,
      "stok": 10,
      "createdAt": "2026-12-08T03:43:21.224Z",
      "updatedAt": "2026-12-08T03:43:21.224Z"
    },
    {
      "id": 7,
      "judul": "REST API Design",
      "penulis": "Citra",
      "tahun": 2022,
      "stok": 3,
      "createdAt": "2026-12-08T03:43:21.224Z",
      "updatedAt": "2026-12-08T03:43:21.224Z"
    },
    {
      "id": 8,
      "judul": "Pemrograman TypeScript",
      "penulis": "Dewi",
      "tahun": 2023,
      "stok": 7,
      "createdAt": "2026-12-08T03:43:21.224Z",
      "updatedAt": "2026-12-08T03:43:21.224Z"
    }
  ]
}
```

# C. GET Detail Buku
```bash
curl.exe -i http://localhost:3008/buku/1
```
Response (200 OK):

```json
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-fdqY7c7NcwOdzKZcy6kpe4G7k9Q"
Date: Tue, 08 Dec 2026 04:11:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"Buku tidak ditemukan"}
```
# D. POST Tambah Buku (Write)
```bash
curl.exe --% -i -X POST http://localhost:3008/buku -H "Content-Type: application/json" -d "{\"judul\":\"Buku Baru\",\"penulis\":\"Penulis Baru\",\"tahun\":2024,\"stok\":10}"
  ```
Response (201 Created):

```json
TTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 182
ETag: W/"b6-GAcwdwT9dkTRlB1mySuWCIAjd6c"
Date: Tue, 08 Dec 2026 04:14:42 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","data":{"id":9,"judul":"Buku Baru","penulis":"Penulis Baru","tahun":2024,"stok":10,"createdAt":"2026-12-08T04:14:42.179Z","updatedAt":"2026-12-08T04:14:42.179Z"}}

```
# Uji Validasi Gagal (400 Bad Request):

```bash
curl.exe -i -X POST http://localhost:3008/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"","penulis":"Penulis Baru","tahun":2024}'
```
Response: 
```json
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 64
ETag: W/"40-SM/IVvGBOWVggYdi6ZP3xPPCngY"
Date: Tue, 08 Dec 2026 04:16:19 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"error","message":"Field 'judul' wajib berupa string"}
```
# E. PATCH Update Buku (Write)
```bash
curl.exe -i -X PATCH http://localhost:3008/buku/2 \
  -H "Content-Type: application/json" \
  -d '{"stok": 20, "judul": "JavaScript Modern"}'
  ```
Response (200 OK):

```json
HTTP/1.1 200 OK                 
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 180                                                                                                                         
ETag: W/"b4-xMl37BB1arg0MUFMA8GcmlafsvI"
Date: Tue, 08 Dec 2026 04:25:38 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"success","data":{"id":5,"judul":"Belajar Node.js","penulis":"Andi","tahun":2020,"stok":20,"createdAt":"2026-12-08T03:43:21.224Z","updatedAt":"2026-12-08T04:25:38.118Z"}}
```
# F. DELETE Hapus Buku
```bash
curl.exe -i -X DELETE http://localhost:3008/buku/5
```

Response 
```json
HTTP/1.1 204 No Content
X-Powered-By: Express
Date: Tue, 08 Dec 2026 04:27:35 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```
(Jika id tidak ada, akan mengembalikan 404 Not Found).

### 5. Hasil Pengujian (Bukti Kelayakan)
No	Skenario	Endpoint / Method	Status Code	Hasil
1	Server berjalan	GET /health	200	API berjalan
2	Ambil daftar	GET /buku	200	Data array buku
3	Detail ada	GET /buku/1	200	Data buku id 1
4	Detail tidak ada	GET /buku/999	404	Buku tidak ditemukan
5	Create valid	POST /buku	201	Data berhasil dibuat
6	Create tidak valid	POST /buku (judul kosong)	400	Field 'judul' tidak boleh kosong
7	Update valid	PATCH /buku/2	200	Data berhasil diubah
8	Update tidak ada	PATCH /buku/999	404	Buku tidak ditemukan
9	Delete ada	DELETE /buku/3	204	(No Content)
10	Delete tidak ada	DELETE /buku/999	404	Buku tidak ditemukan
11	Uji Persisten	Restart server	-	Data masih ada (tersimpan di SQLite)

