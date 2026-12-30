# Bukti Testing Pertemuan 11

Folder ini digunakan untuk menyimpan screenshot hasil pengujian keamanan API pada mini project.

## Daftar Pengujian

| No. | Pengujian | Hasil |
|---|---|---|
| 1 | Security header menggunakan Helmet | Berhasil. Respons API menampilkan security header. |
| 2 | Validasi input tidak valid | Berhasil. Judul kurang dari 3 karakter dan data tidak valid ditolak dengan HTTP 400. |
| 3 | CORS dengan origin terdaftar | Berhasil. Server mengirimkan header Access-Control-Allow-Origin. |
| 4 | CORS dengan origin tidak terdaftar | Berhasil. Respons tidak memiliki header Access-Control-Allow-Origin. |
| 5 | Rate limiting POST /api/buku | Berhasil. Request keenam mendapatkan HTTP 429 setelah batas 5 request per menit tercapai. |
| 6 | Pembatasan ukuran body | Berhasil. Request melebihi batas mendapatkan HTTP 413. |
| 7 | Error handler | Berhasil. JSON tidak valid mendapatkan HTTP 400 dan pesan umum, sedangkan body terlalu besar mendapatkan HTTP 413. |
| 8 | Pengujian query database | Berhasil. Input pengujian SQL injection tersimpan sebagai teks biasa dan pengelolaan database menggunakan Prisma ORM. |

## Catatan

Screenshot dapat ditambahkan ke folder ini sebagai bukti pendukung setiap pengujian.
