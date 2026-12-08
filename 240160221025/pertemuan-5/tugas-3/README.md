Nama : Muhamad kurnia
NPM: 240160221025

# RESTful API Manajemen Buku

API Express.js untuk mengelola resource **buku** (judul, penulis) dengan data in-memory.

## Cara Menjalankan

```bash
npm install
npm start
# atau mode dev:
npm run dev
```

Server berjalan di `http://localhost:3000`.

## Kontrak Endpoint

| Method | Endpoint | Deskripsi | Sukses | Error |
|--------|----------|-----------|--------|-------|
| GET | `/api/buku` | List buku + filter | 200 | – |
| GET | `/api/buku/:id` | Detail buku | 200 | 400, 404 |
| POST | `/api/buku` | Tambah buku | 201 | 400 |
| PUT | `/api/buku/:id` | Update penuh | 200 | 400, 404 |
| PATCH | `/api/buku/:id` | Partial update | 200 | 400, 404 |
| DELETE | `/api/buku/:id` | Hapus buku | 204 | 400, 404 |

**Query parameter filter:**
- `penulis` — filter penulis (partial, case-insensitive)
- `judul` — filter judul (partial, case-insensitive)
- `sort` — `judul` atau `id`

## Contoh Request & Response

### 1. GET collection
```bash
curl http://localhost:3000/api/buku
#hasil

{"success":true,"message":"Daftar buku berhasil diambil","data":[{"id":1,"judul":"Belajar Node.js","penulis":"Andi"},{"id":2,"judul":"JavaScript Dasar","penulis":"Budi"},{"id":3,"judul":"REST API","penulis":"Citra"}],"meta":{"total":3,"filter":{"penulis":null,"judul":null,"sort":null}}}
```
**200 OK**
```json
{
  "success": true,
  "message": "Daftar buku berhasil diambil",
  "data": [
    { "id": 1, "judul": "Belajar Node.js", "penulis": "Andi" },
    { "id": 2, "judul": "JavaScript Dasar", "penulis": "Budi" },
    { "id": 3, "judul": "REST API", "penulis": "Citra" }
  ],
  "meta": { "total": 3, "filter": { "penulis": null, "judul": null, "sort": null } }
}
```

### 2. GET dengan query parameter
```bash
curl "http://localhost:3000/api/buku?penulis=citra&sort=judul"
#hasil

{"success":true,"message":"Daftar buku berhasil diambil","data":[{"id":3,"judul":"REST API","penulis":"Citra"}],"meta":{"total":1,"filter":{"penulis":"citra","judul":null,"sort":"judul"}}}
```
**200 OK** → mengembalikan buku penulis Citra, terurut judul.

```bash
curl "http://localhost:3000/api/buku?judul=java"

#haSIL
{"success":true,"message":"Daftar buku berhasil diambil","data":[{"id":2,"judul":"JavaScript Dasar","penulis":"Budi"}],"meta":{"total":1,"filter":{"penulis":null,"judul":"java","sort":null}}}
```
**200 OK** → buku yang judulnya mengandung "java".

### 3. GET detail
```bash
curl http://localhost:3000/api/buku/2
#hasil
{"success":true,"message":"Detail buku berhasil diambil","data":{"id":2,"judul":"JavaScript Dasar","penulis":"Budi"}}
```
**200 OK**
```json
{
  "success": true,
  "message": "Detail buku berhasil diambil",
  "data": { "id": 2, "judul": "JavaScript Dasar", "penulis": "Budi" }
}
```

### 4. POST create
```bash
curl -X POST http://localhost:3000/api/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Pemrograman JavaScript","penulis":"Dewi"}'

  #hasil

  {
    "success":  true,
    "message":  "Buku berhasil ditambahkan",
    "data":  {
                 "id":  4,
                 "judul":  "Pemrograman JavaScript",
                 "penulis":  "Dewi"
             }
}
```
**201 Created**
```json
{
  "success": true,
  "message": "Buku berhasil ditambahkan",
  "data": { "id": 4, "judul": "Pemrograman JavaScript", "penulis": "Dewi" }
}
```
**400 Bad Request** (jika `judul` kosong):
```json
{
  "success": false,
  "message": "Validasi gagal",
  "errors": ["judul wajib diisi (string non-kosong)"]
}
```

### 5. PUT update penuh
```bash
curl -X PUT http://localhost:3000/api/buku/2 \
  -H "Content-Type: application/json" \
  -d '{"judul":"JavaScript Modern","penulis":"Budi Santoso"}'

  #hasil
  {
    "success":  true,
    "message":  "Buku berhasil diperbarui (full update)",
    "data":  {
                 "id":  2,
                 "judul":  "JavaScript Modern",
                 "penulis":  "Budi Santoso"
             }
}
```
**200 OK** — seluruh field diganti.

### 6. PATCH partial update
```bash
curl -X PATCH http://localhost:3000/api/buku/2 \
  -H "Content-Type: application/json" \
  -d '{"judul":"JavaScript ES2024"}'

  #hasil
  {
    "success":  true,
    "message":  "Buku berhasil diperbarui (partial update)",
    "data":  {
                 "id":  2,
                 "judul":  "JavaScript ES2024",
                 "penulis":  "Budi Santoso"
             }
}
```
**200 OK** — hanya `judul` yang berubah, `penulis` tetap.

### 7. DELETE
```bash
curl -X DELETE http://localhost:3000/api/buku/3
```
**204 No Content** — body kosong.

**404 Not Found** (id tidak ada):
```json
{
  "success": false,
  "message": "Buku dengan id 999 tidak ditemukan"
}
```

### 8. Validasi param id
```bash
curl http://localhost:3000/api/buku/abc

#hasil
{"success":false,"message":"Validasi gagal","errors":["id harus berupa bilangan bulat positif"]}
```
**400 Bad Request**
```json
{
  "success": false,
  "message": "Validasi gagal",
  "errors": ["id harus berupa bilangan bulat positif"]
}
```

## Hasil Pengujian

| No | Skenario | Endpoint | Status | Hasil |
|----|----------|----------|--------|-------|
| 1 | List semua buku | GET `/api/buku` | 200 | ✅ 3 data |
| 2 | Filter `penulis=citra` | GET `/api/buku?penulis=citra` | 200 | ✅ 1 data |
| 3 | Filter `judul=java` | GET `/api/buku?judul=java` | 200 | ✅ 1 data |
| 4 | Detail id=2 | GET `/api/buku/2` | 200 | ✅ data id 2 |
| 5 | Detail id=999 | GET `/api/buku/999` | 404 | ✅ error message |
| 6 | Create valid | POST `/api/buku` | 201 | ✅ data baru |
| 7 | Create judul kosong | POST `/api/buku` | 400 | ✅ errors array |
| 8 | PUT valid | PUT `/api/buku/2` | 200 | ✅ data diganti |
| 9 | PUT id tidak ada | PUT `/api/buku/999` | 404 | ✅ error |
| 10 | PATCH valid | PATCH `/api/buku/2` | 200 | ✅ field parsial |
| 11 | PATCH body kosong | PATCH `/api/buku/2` | 400 | ✅ errors |
| 12 | DELETE valid | DELETE `/api/buku/3` | 204 | ✅ body kosong |
| 13 | DELETE id tidak ada | DELETE `/api/buku/999` | 404 | ✅ error |
| 14 | Param id invalid | GET `/api/buku/abc` | 400 | ✅ errors |
| 15 | Route tak dikenal | GET `/api/unknown` | 404 | ✅ error |

Semua pengujian di atas **LULUS** ✅.