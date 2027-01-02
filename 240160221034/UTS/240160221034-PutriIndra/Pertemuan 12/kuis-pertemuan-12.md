# Kuis Formatif Pertemuan 12

## 1. Mengapa Express 5 tidak memerlukan `try/catch` pada setiap handler async?

Karena Express 5 secara otomatis meneruskan error dari Promise yang ditolak (rejected) ke error handler berikutnya. Jadi, kita tidak perlu menulis `try/catch` pada setiap handler async untuk meneruskan error.

## 2. Apa perbedaan error operasional dan error pemrograman, serta bagaimana masing-masing diperlakukan?

Error operasional adalah kesalahan yang memang bisa terjadi saat aplikasi berjalan, misalnya data tidak ditemukan atau input tidak valid. Error ini ditangani dengan pesan yang aman dan status HTTP yang sesuai.

Error pemrograman adalah kesalahan akibat bug dalam kode, misalnya salah menggunakan variabel atau kesalahan logika. Error ini perlu diperbaiki oleh programmer dan detailnya tidak boleh ditampilkan kepada pengguna.

## 3. Mengapa status HTTP harus berbeda antara validasi gagal dan kegagalan server?

Karena status HTTP membantu menjelaskan penyebab kesalahan. Validasi gagal menggunakan status `400 Bad Request`, sedangkan kegagalan server menggunakan `500 Internal Server Error`. Dengan begitu, client dan developer lebih mudah mengetahui jenis masalahnya.

## 4. Mengapa kode error dipisahkan dari pesan error?

Karena kode error lebih konsisten dan mudah digunakan oleh program untuk mengenali jenis kesalahan. Sementara itu, pesan error digunakan untuk menjelaskan kesalahan kepada pengguna. Pemisahan ini juga memudahkan perubahan pesan tanpa mengubah kode error.

## 5. Mengapa log sebaiknya ditulis sebagai JSON per baris?

Karena format JSON mudah dibaca oleh program dan dapat diolah oleh sistem pemantauan. Setiap baris berisi satu kejadian sehingga log lebih mudah dicari, difilter, dan dianalisis.

## 6. Mengapa nilai konfigurasi yang salah sebaiknya menghentikan proses?

Karena konfigurasi yang salah dapat menyebabkan aplikasi berjalan tidak semestinya atau mengalami kegagalan. Dengan menghentikan proses sejak awal, kesalahan bisa diketahui lebih cepat sebelum aplikasi menerima request.

## 7. Apa manfaat `X-Request-Id` saat menelusuri kegagalan?

`X-Request-Id` memberikan identitas unik untuk setiap request. ID ini membantu developer mencocokkan request dengan log sehingga lebih mudah menemukan penyebab kesalahan.

## 8. Mengapa koneksi database perlu ditutup saat proses dihentikan?

Karena koneksi database yang tidak ditutup dapat menggunakan sumber daya secara terus-menerus. Dengan menutup koneksi secara teratur saat server dihentikan, aplikasi dapat melakukan graceful shutdown dan menghindari proses yang tertinggal.