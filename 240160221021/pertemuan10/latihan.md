# Latihan Individu Pertemuan 10 - JWT dan Authorization

## 1 dan 2. Role staf dan pengujian
Diterapkan pada mini project di folder uts. Menambah, mengubah, dan menghapus peralatan hanya untuk role staf.
Login, akses tanpa token, token rusak, dan role tidak sesuai diuji dengan uji-p10.ts (20 dari 20 lolos).

## 3. Mengapa exp harus diverifikasi pada setiap request?
Token tidak disimpan di server, sehingga tidak bisa langsung dihapus. exp menjadi batas waktu agar token mati sendiri.
Tanpa pengecekan exp, token yang dicuri bisa dipakai selamanya. Pengecekan dilakukan di setiap request karena
token yang tadi masih berlaku bisa saja sekarang sudah kedaluwarsa.

## 4. Token 15 menit dibanding 24 jam ketika bocor
Token 24 jam lebih berbahaya karena pencuri punya waktu seharian untuk memakainya, sedangkan token 15 menit
paling lama hanya 15 menit. Kekurangan masa berlaku yang pendek adalah pengguna lebih sering login ulang,
karena project ini belum memakai refresh token.
