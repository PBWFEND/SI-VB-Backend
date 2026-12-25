Kuis Formatif

Perbedaan Authentication dan Authorization
Authentication berfokus pada verifikasi identitas pengguna untuk memastikan siapa yang sedang mengakses sistem, misalnya melalui pemeriksaan kredensial seperti email dan password saat login. Sementara itu, authorization mengatur hak akses dan tindakan yang diizinkan setelah pengguna terautentikasi, seperti membedakan akses antara pengguna biasa dan admin serta membatasi sumber daya atau data yang boleh diakses.

Fungsi Salt pada Password Hashing
Salt adalah nilai acak yang unik untuk setiap akun dan ditambahkan sebelum proses hashing password. Dengan salt yang berbeda-beda, dua pengguna yang memiliki password identik akan menghasilkan nilai hash yang berbeda di database, sehingga mempersulit serangan rainbow table maupun percobaan pencocokan hash secara massal.

Kenapa Password Tidak Boleh Disimpan sebagai Plaintext
Menyimpan password dalam bentuk plaintext (teks biasa tanpa hashing) membuat seluruh password langsung terbaca apabila terjadi kebocoran data atau pencurian dump database. Risiko ini semakin besar jika pengguna memakai password yang sama di berbagai layanan, karena kebocoran satu sistem dapat membahayakan akun pengguna di sistem lainnya.

Kenapa Gagal Login Sebaiknya Pakai Pesan Umum
Pesan kesalahan umum seperti "Email atau password salah" tidak memberi tahu bagian mana yang keliru—apakah email tidak terdaftar atau password yang tidak sesuai. Hal ini menyulitkan pihak tidak berwenang untuk melakukan account enumeration (memastikan email mana saja yang valid di sistem) sebelum melancarkan serangan lanjutan.

Satu Perbedaan Session dan Token
Pada session, status atau data sesi disimpan di sisi server dan client hanya mengirimkan session ID pada setiap permintaan, sedangkan pada token (seperti JWT), data klaim autentikasi dibawa langsung di dalam token yang dikirimkan client sehingga server tidak perlu menyimpan state sesi yang sama di memori atau penyimpanan sesi.