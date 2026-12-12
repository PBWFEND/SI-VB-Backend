# Refleksi – Keamanan API

## Mengapa Helmet Tidak Dapat Mencegah SQL Injection?

Helmet tidak dapat mencegah SQL Injection karena fungsi utama Helmet adalah menambahkan HTTP security headers pada respons server. Header tersebut digunakan untuk membantu melindungi aplikasi dari beberapa risiko keamanan pada sisi browser, seperti clickjacking dan serangan tertentu yang berkaitan dengan konten halaman web.

Sementara itu, SQL Injection merupakan serangan yang terjadi ketika input dari pengguna dimasukkan ke dalam perintah SQL tanpa pengamanan yang tepat. Serangan ini berhubungan langsung dengan cara aplikasi menyusun dan menjalankan query ke database, bukan dengan HTTP security headers.

Oleh karena itu, penggunaan Helmet saja tidak cukup untuk melindungi database dari SQL Injection.

Untuk mencegah SQL Injection, pengembang perlu menggunakan parameterized query atau prepared statement agar input pengguna diperlakukan sebagai data, bukan sebagai bagian dari perintah SQL. Selain itu, penggunaan ORM seperti Prisma melalui metode query yang aman juga dapat membantu mengurangi risiko SQL Injection.

Dengan demikian, Helmet dan perlindungan terhadap SQL Injection memiliki fungsi yang berbeda. Helmet membantu meningkatkan keamanan komunikasi HTTP, sedangkan pencegahan SQL Injection harus dilakukan pada bagian pengolahan query database.