# Kuis Formatif Pertemuan 13

## 1. Mengapa unit pengujian lebih cepat daripada integrasi pengujian?

Karena unit testing hanya menguji bagian kecil dari kode secara terpisah, sehingga prosesnya lebih sederhana dan tidak memerlukan banyak komponen tambahan. Sedangkan integration testing menguji hubungan beberapa komponen, seperti aplikasi, database, dan endpoint API.

## 2. Apa perbedaan pernyataan pada `code` dan pada `message`?

`code` merupakan kode identitas error yang bersifat konsisten dan digunakan program untuk mengenali jenis kesalahan. Sedangkan `message` merupakan penjelasan kesalahan yang lebih mudah dipahami oleh manusia.

## 3. Mengapa `app.listen(0)` dipakai pada uji integrasi?

Karena angka `0` membuat sistem operasi memilih port kosong secara otomatis. Hal ini menghindari bentrok dengan port aplikasi lain saat pengujian berlangsung.

## 4. Apa manfaat `beforeEach` dalam menjaga uji determinisme?

`beforeEach` digunakan untuk menyiapkan kondisi awal sebelum setiap pengujian dijalankan. Dengan membersihkan atau mengatur ulang data, setiap pengujian dapat berjalan secara konsisten dan tidak bergantung pada hasil pengujian sebelumnya.

## 5. Mengapa kasus wajib negatif disertakan dalam test suite?

Karena API tidak hanya harus berhasil menangani input yang benar, tetapi juga harus mampu menangani input yang salah atau kondisi yang tidak sesuai. Pengujian negatif memastikan aplikasi memberikan error dan status HTTP yang tepat.

## 6. Apa akibatnya jika test bergantung pada data yang dibuat test lain?

Pengujian menjadi tidak mandiri dan hasilnya bisa berbeda-beda tergantung urutan pelaksanaan. Jika satu test gagal, test lainnya juga bisa ikut gagal meskipun kodenya benar.

## 7. Apa yang dibuktikan oleh kesamaan antara header `X-Request-Id` dan `requestId` pada body?

Hal tersebut membuktikan bahwa identitas request yang sama digunakan pada header dan response body. Dengan begitu, developer lebih mudah mencocokkan response dengan log ketika menelusuri kesalahan.

## 8. Mengapa `npm run typecheck` tetap dijalankan ketika seluruh tes sudah lulus?

Karena testing memeriksa perilaku aplikasi saat dijalankan, sedangkan typecheck memeriksa kesesuaian tipe data TypeScript. Keduanya saling melengkapi untuk membantu menemukan kesalahan sebelum aplikasi digunakan.