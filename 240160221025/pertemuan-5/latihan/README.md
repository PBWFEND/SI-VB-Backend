# Laporan Pengujian Pertemuan 5 - Mahasiswa API

Nama    : Muhamad Kurnia
NPM     : 240160221025

## Cara Menjalankan

```bash
# 1) install dependency
npm install

# 2) jalankan server
npm start
# atau auto-reload saat development
npm run dev

hasilnya:
REST API berjalan di http://localhost:3007

```

# Uji Filter Query /mahasiswa?prodi=... (200 OK)
curl -i "http://localhost:3007/mahasiswa?prodi=Sistem%20Informasi"

hasilnya:
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 234
ETag: W/"ea-z4Mqwhfx4x5S22iEm++ikG4qTlc"
Date: Wed, 11 Nov 2026 14:44:17 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"Data mahasiswa berhasil diambil","data":[{"nim":"F1D022001","nama":"Jhon Doe","prodi":"Sistem Informasi","angkatan":2024},{"nim":"F1D022002","nama":"Ani Lestari","prodi":"Sistem Informasi","angkatan":2023}]}

# Uji GET /mahasiswa/:nim (200 OK)
curl.exe -i http://localhost:3007/mahasiswa/F1D022001

hasilnya:
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 150
ETag: W/"96-yue3wIOa55z/oYoe70SRNZMBgLc"
Date: Wed, 11 Nov 2026 14:44:47 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"Detail mahasiswa berhasil diambil","data":{"nim":"F1D022001","nama":"Jhon Doe","prodi":"Sistem Informasi","angkatan":2024}}

# Uji GET /mahasiswa/:nim - Tidak Ditemukan (404 Not Found)
curl.exe -i http://localhost:3007/mahasiswa/F1D022999

hasilnya:
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
Content-Length: 55
ETag: W/"37-hh1nByxSF+Si9hn2Iqhiywxemwg"
Date: Wed, 11 Nov 2026 14:45:52 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":false,"message":"Mahasiswa tidak ditemukan"}

# Uji POST /mahasiswa - Validasi Gagal (400 Bad Request)
curl.exe -i -X POST http://localhost:3007/mahasiswa \
  -H "Content-Type: application/json" \
  -d '{"nim":"F1D022003", "nama":"Budi"}'

hasilnya:
HTTP/1.1 400 Bad Request
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 1083
Date: Wed, 11 Nov 2026 14:48:25 GMT
Connection: keep-alive
Keep-Alive: timeout=5


# Uji POST /mahasiswa - Berhasil (201 Created)
curl.exe -i -X POST http://localhost:3007/mahasiswa \
  -H "Content-Type: application/json" \
  -d '{"nim":"240160221025", "nama":"Muhamad Kurnia", "prodi":"Sistem Informasi", "angkatan":2024}'

hasilnya:
{
    "success":  true,
    "message":  "Mahasiswa berhasil ditambahkan",
    "data":  {
                 "nim":  "240160221025",
                 "nama":  "Muhamad Kurnia",
                 "prodi":  "Sistem Informasi",
                 "angkatan":  2024
             }
}

# Uji PATCH /mahasiswa/:nim (200 OK)
curl.exe -i -X PATCH http://localhost:3007/mahasiswa/F1D022003 \
  -H "Content-Type: application/json" \
  -d '{"angkatan": 2024}'

hasilnya:
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 125
ETag: W/"7d-kYq8zOj33w0rC+JR0ByNQhwgum4"
Date: Wed, 11 Nov 2026 14:53:45 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"success":true,"message":"Data mahasiswa F1D022003 berhasil diperbarui sebagian","data":{"nim":"F1D022003","angkatan":2024}}

# Uji DELETE /mahasiswa/:nim (204 No Content)
curl.exe -i -X DELETE http://localhost:3007/mahasiswa/F1D022003

hasilnya:
HTTP/1.1 204 No Content
Date: Wed, 11 Nov 2026 14:56:58 GMT
Connection: keep-alive
Keep-Alive: timeout=5