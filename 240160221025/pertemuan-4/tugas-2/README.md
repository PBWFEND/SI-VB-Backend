Nama : Muhamad Kurnia
NPM : 240160221025
Kelas : V-B

# Tugas 2 — REST Endpoint dengan Express.js

Aplikasi Express.js sederhana untuk satu resource **buku** (lanjutan dari Tugas 1).

## Struktur Project

```
tugas-2-express/
├── package.json
├── app.js
├── server.js
├── routes/buku.routes.js
├── controllers/buku.controller.js
├── services/buku.service.js
├── middlewares/
│   ├── logger.js
│   ├── notFound.js
│   └── errorHandler.js
└── README.md
```

## Cara Menjalankan

```bash
npm install
npm start
# atau mode watch:
npm run dev
````
Server berjalan di `http://localhost:3000`.

## Daftar Endpoint

| Method | Endpoint        | Keterangan                          |
|--------|-----------------|-------------------------------------|
| GET    | `/`             | Info API                            |
| GET    | `/buku`         | Daftar buku (bisa `?q=keyword`)     |
| GET    | `/buku/:id`     | Detail buku berdasarkan id          |
| POST   | `/buku`         | Tambah buku baru                    |
| PUT    | `/buku/:id`     | Ubah data buku                      |
| DELETE | `/buku/:id`     | Hapus buku                          |

## Contoh Request

**GET daftar**
```bash
curl http://localhost:3000/buku
hasil:
{"status":"success","total":3,"query":null,"data":[{"id":1,"judul":"Belajar Node.js","penulis":"Andi"},{"id":2,"judul":"JavaScript Dasar","penulis":"Budi"},{"id":3,"judul":"REST API","penulis":"Citra"}]}
```

**GET daftar dengan query**
```bash
curl "http://localhost:3000/buku?q=java"
hasil: 
{"status":"success","total":1,"query":"java","data":[{"id":2,"judul":"JavaScript Dasar","penulis":"Budi"}]}

```

**GET detail**
```bash
curl http://localhost:3000/buku/1
 hasil:
  {"status":"success","data":{"id":1,"judul":"Belajar Node.js","penulis":"Andi"}}
```


```

```
**POST tambah**
```bash
curl -X POST http://localhost:3000/buku \
  -H "Content-Type: application/json" \
  -d '{"judul":"Express.js Lanjut","penulis":"Dewi"}'
#hasil:
  {
    "status":  "success",
    "data":  {
                 "id":  4,
                 "judul":  "Express.js Lanjut",
                 "penulis":  "Dewi"
             }
}

  
```

**PUT ubah**
```bash
curl -X PUT http://localhost:3000/buku/2 \
  -H "Content-Type: application/json" \
  -d '{"judul":"JavaScript Modern"}'

  #hasil
  {
    "status":  "success",
    "data":  {
                 "id":  2,
                 "judul":  "JavaScript Modern"
             }
}
```

**DELETE hapus**
```bash
curl -X DELETE http://localhost:3000/buku/3

#hasil

{"status":"success","message":"Buku berhasil dihapus","data":{"id":3,"judul":"REST API","penulis":"Citra"}}
```

## Hasil Pengujian

| Uji | Request                          | Status | Hasil |
|-----|----------------------------------|--------|-------|
| 1   | GET `/buku`                      | 200    | Menampilkan 3 buku |
| 2   | GET `/buku?q=java`               | 200    | Hanya buku berjudul mengandung "java" |
| 3   | GET `/buku/1`                    | 200    | Detail buku id 1 |
| 4   | GET `/buku/999`                  | 404    | `{"status":"error","message":"Buku tidak ditemukan"}` |
| 5   | POST `/buku` valid               | 201    | Buku baru dibuat |
| 6   | POST `/buku` tanpa `judul`       | 400    | `{"status":"error","message":"Field 'judul' dan 'penulis' wajib diisi"}` |
| 7   | PUT `/buku/2` valid              | 200    | Buku id 2 berubah |
| 8   | PUT `/buku/999`                  | 404    | Buku tidak ditemukan |
| 9   | DELETE `/buku/3`                 | 200    | Buku terhapus |
| 10  | DELETE `/buku/3` (lagi)          | 404    | Buku tidak ditemukan |
| 11  | GET `/tidak-ada`                 | 404    | Handler 404 middleware |
| 12  | POST body JSON tidak valid       | 400    | Error handling JSON parser |