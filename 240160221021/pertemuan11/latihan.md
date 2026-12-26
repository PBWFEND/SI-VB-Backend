# Latihan Individu Pertemuan 11

## 1. Batas laju lebih ketat pada POST

Pada mini project, POST /peralatan dibatasi 5 request per menit (batas global 20 per 15 detik). Bukti: uji-p11.ts mengatur batas 3, lalu POST berikutnya dijawab 429.

## 2. Panjang minimal

Nama peralatan minimal 3 karakter (padanan judul pada contoh buku). Nama "ab" dijawab 400.

## 3. Origin tidak terdaftar

Request dengan Origin https://evil.test tetap dijawab 200, tetapi server tidak mengirim header Access-Control-Allow-Origin. Browser lalu menolak halaman tersebut membaca response. Request tetap sampai ke server, jadi CORS bukan pengganti autentikasi.

## 4. Mengapa helmet tidak mencegah SQL injection

helmet hanya menambah header pada response sebagai instruksi untuk browser. SQL injection terjadi di server saat input ikut membentuk teks query, dan penyerang bisa memakai curl yang mengabaikan header. Pencegahnya adalah query terparameterisasi.

## 5. Skenario di luar kemampuan filter input

Mahasiswa mengirim DELETE /peralatan/1. Inputnya valid, masalahnya ada pada hak akses. Mitigasinya authentication dan authorization di server (middleware periksaRole dari Pertemuan 10).
