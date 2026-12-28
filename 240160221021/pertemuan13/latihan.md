# Latihan Individu Pertemuan 13

Nama dan NIM: Lintang Azzahra Govarana (240160221021)

Contoh di modul memakai resource buku, di sini disesuaikan dengan resource peralatan laboratorium.

## 1. DELETE dengan status 204 dan 404

Endpoint sudah ada sejak UTS. Ditambahkan dua test: hapus data yang ada (204, lalu GET menjadi 404) dan hapus id 999 (404).

## 2. Filter nama tidak membedakan huruf besar dan kecil

Test `?nama=MIKRO` menemukan data bernama Mikroskop.

## 3. Mengubah teks pesan conflictError

Pesan "Kode peralatan sudah terdaftar" diubah sementara. Hasil tetap 29 pass, 0 fail karena test memeriksa `code`, bukan `message`. Sisi lemahnya, pesan yang salah atau membingungkan tidak akan tertangkap test.

## 4. Nama 101 karakter

Unit test memastikan nama 101 karakter ditolak dengan status 400 dan pesan batas 100 karakter.

## 5. Merusak aturan sementara

Batas bawah jumlah diubah dari 1 menjadi 2. Hasil 28 pass, 1 fail (test "menerima jumlah 1 sebagai batas bawah"). Setelah dikembalikan, 29 pass, 0 fail.

## 6. Menjalankan test berulang

npm test dijalankan dua kali berturut-turut dan hasilnya sama. Setiap test mulai dari database kosong.

Catatan: angka 29 pada nomor 3 dan 5 berasal dari sebelum test pengulangan ditambahkan. Total sekarang 30.
