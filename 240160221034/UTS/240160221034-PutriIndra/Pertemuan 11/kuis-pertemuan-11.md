# Kuis Formatif Pertemuan 11

## 1. Mengapa query terparameterisasi lebih aman dibandingkan penggabungan teks SQL?

Karena query terparameterisasi memisahkan perintah SQL dengan data yang dimasukkan pengguna. Jadi, input pengguna tidak dianggap sebagai perintah SQL yang bisa mengubah atau mengganggu database. Cara ini bisa mencegah SQL Injection.

## 2. Apa tugas utama keamanan header terhadap browser?

Keamanan header berfungsi memberikan perlindungan tambahan pada browser saat mengakses aplikasi. Contohnya untuk mengurangi risiko serangan seperti clickjacking dan mengatur konten yang boleh dijalankan browser.

## 3. Mengapa CORS bukan mekanisme keamanan?

Karena CORS hanya mengatur origin mana yang boleh membaca respons dari server melalui browser. CORS tidak memeriksa identitas pengguna dan tidak bisa menggantikan autentikasi maupun otorisasi.

## 4. Apa tujuan membatasi tingkat login titik akhir?

Tujuannya untuk membatasi jumlah percobaan login dalam waktu tertentu agar tidak ada orang yang mencoba menebak password berkali-kali. Dengan begitu, risiko serangan brute force bisa dikurangi.

## 5. Mengapa error handler tidak boleh mengirim pesan error database ke klien?

Karena pesan error database bisa berisi informasi penting tentang sistem, seperti struktur tabel atau query database. Kalau informasi tersebut diketahui orang lain, bisa dimanfaatkan untuk menyerang aplikasi. Jadi, klien cukup menerima pesan error umum saja.

## 6. Mengapa rahasia harus dibaca dari lingkungan?

Karena informasi rahasia seperti password database sebaiknya tidak ditulis langsung di dalam kode program. Dengan menggunakan environment variable, informasi tersebut lebih aman dan mengurangi risiko bocor saat kode diunggah ke GitHub.