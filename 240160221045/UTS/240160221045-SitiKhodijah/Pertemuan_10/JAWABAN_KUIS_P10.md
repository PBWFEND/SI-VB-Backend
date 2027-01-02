# Kuis Formatif P10 – JWT dan Authorization

## 1. Apa perbedaan HTTP status 401 dan 403?

401 Unauthorized menunjukkan bahwa pengguna belum berhasil melakukan autentikasi, misalnya karena token tidak ada, tidak valid, atau sudah kedaluwarsa.

Sedangkan 403 Forbidden menunjukkan bahwa pengguna sudah terautentikasi, tetapi tidak memiliki hak akses untuk mengakses endpoint tersebut.

## 2. Apa fungsi signature pada JWT?

Signature berfungsi untuk memastikan bahwa token berasal dari pihak yang memiliki secret key yang sesuai dan isi token tidak mengalami perubahan atau manipulasi.

## 3. Mengapa password tidak boleh dimasukkan ke dalam payload JWT?

Karena payload JWT hanya di-encode, bukan dienkripsi. Artinya, isi payload dapat dibaca oleh pihak yang memperoleh token. Jika password dimasukkan, informasi sensitif pengguna dapat diketahui oleh pihak lain.

## 4. Mengapa token sebaiknya dikirim melalui Authorization Header, bukan query string?

Karena query string dapat tersimpan dalam riwayat browser, log server, atau informasi URL lainnya. Penggunaan Authorization Header dengan format Bearer lebih tepat untuk mengirim token autentikasi.

## 5. Mengapa JWT secret harus disimpan dalam environment variable?

Agar secret tidak ditulis langsung di dalam kode program dan tidak mudah ikut terunggah ke repository. Penyimpanan melalui environment variable membantu menjaga keamanan informasi rahasia aplikasi.

## 6. Apa risiko utama jika access token memiliki masa berlaku terlalu lama?

Jika token dicuri atau diketahui pihak lain, token tersebut dapat digunakan untuk mengakses aplikasi selama masih berlaku. Semakin lama masa berlaku token, semakin panjang pula kesempatan penyalahgunaannya. Oleh karena itu, access token sebaiknya menggunakan masa berlaku yang relatif singkat.
