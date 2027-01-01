Kuis UTS Backend – BookSpace
1. Apa perbedaan antara data yang disimpan di memori dan data yang disimpan di database? Mengapa mini project UTS harus menggunakan database?

Data yang disimpan di memori hanya bertahan selama aplikasi berjalan. Jika server dimatikan atau di-restart, data tersebut bisa hilang. Sedangkan data yang disimpan di database bersifat persisten, sehingga tetap tersimpan meskipun server dimatikan.

Mini project UTS harus menggunakan database agar data dapat disimpan secara permanen, dikelola dengan baik, dan dapat diakses kembali kapan saja.

2. Sebutkan empat operasi CRUD dan method HTTP yang sesuai untuk masing-masing.

Empat operasi CRUD dan method HTTP yang sesuai adalah:
- Create menggunakan POST untuk menambahkan data baru.
- Read menggunakan GET untuk membaca atau mengambil data.
- Update menggunakan PUT untuk memperbarui data.
- Delete menggunakan DELETE untuk menghapus data.
3. Status code apa yang dikirim untuk POST saat sukses, dan mengapa bukan 200?

Status code yang digunakan adalah 201 Created karena request POST berhasil membuat data baru. Bukan 200 OK karena kode 201 secara khusus menunjukkan bahwa sebuah resource baru berhasil dibuat.

4. Apa yang terjadi bila express.json() didaftarkan setelah route yang membaca request.body?

Jika express.json() didaftarkan setelah route, request body tidak akan diproses terlebih dahulu oleh middleware JSON. Akibatnya, request.body bisa bernilai undefined, sehingga data yang dikirim melalui POST atau PUT tidak dapat dibaca dengan benar.

5. Bagaimana cara memastikan data yang dibuat masih ada setelah server di-restart?

Caranya adalah dengan menambahkan data ke database, kemudian mematikan server dan menjalankannya kembali. Setelah server aktif, lakukan request GET untuk mengambil data berdasarkan ID. Jika data masih muncul, berarti penyimpanan database berhasil dan data bersifat persisten.

6. Mengapa validasi input perlu dilakukan di controller, bukan di service?

Validasi input dilakukan di controller karena controller bertugas menerima request dari pengguna dan memeriksa apakah data yang dikirim sudah sesuai sebelum diteruskan ke service. Dengan begitu, data yang tidak valid dapat ditolak lebih awal dan service dapat fokus pada proses bisnis serta pengolahan data ke database.

Kuis Formatif Tambahan (JWT & Authorization)

1. Apa perbedaan 401 Unauthorized dan 403 Forbidden?
Kalau 401 Unauthorized itu saat sistem belum bisa memastikan siapa yang sedang mengakses—misalnya tidak ada token yang dikirim, tokennya salah atau sudah kedaluwarsa, jadi belum lolos tahap autentikasi. Sedangkan 403 Forbidden muncul ketika identitas penggunanya sebenarnya sudah dikenali lewat token yang valid, tetapi perannya tidak punya izin untuk membuka endpoint tersebut, misalnya akun mahasiswa mencoba menambah buku yang khusus untuk staf.

2. Apa fungsi signature pada JWT?
Fungsinya untuk memastikan token benar-benar asli dan isinya belum diubah di tengah jalan. Signature dibuat dari header dan payload menggunakan secret yang hanya diketahui server. Begitu token masuk ke server, sistem akan memeriksa ulang signature-nya; kalau ada yang mengutak-atik isi token seperti mengganti role tanpa tahu secret-nya, verifikasinya langsung gagal.

3. Mengapa payload JWT tidak boleh memuat password?
Karena isi payload JWT itu hanya di-encode Base64, bukan dienkripsi. Artinya siapa pun yang melihat tokennya bisa langsung membaca isi payload-nya. Jadi menaruh password di sana sangat berisiko karena membocorkan informasi sensitif. Cukup taruh data identitas yang memang dibutuhkan saja, seperti id, email, dan role.

4. Mengapa token dikirim pada header Authorization, bukan query string?
Kalau token ditaruh di query string URL, alamat lengkapnya gampang terekam di log server, riwayat browser, atau referer saat berpindah halaman. Mengirim token lewat header Authorization jauh lebih rapi dan aman karena tidak ikut menempel di alamat URL yang sering tercatat di log.

5. Mengapa secret JWT harus dibaca dari environment?
Supaya kunci rahasianya tidak tertulis langsung di dalam kode program. Kalau sampai ikut ter-upload ke repository atau dibagikan kodenya, secret tersebut bisa ketahuan orang lain. Selain itu, membaca dari environment bikin pengaturan jadi lebih fleksibel kalau aplikasinya dijalankan di lingkungan berbeda seperti development atau production.

6. Apa risiko utama access token berumur sangat lama?
Kalau tokennya sampai bocor atau terambil pihak lain, orang tersebut punya waktu yang sangat panjang untuk memakai akses akun itu sebelum tokennya habis. Karena JWT bersifat stateless, server juga tidak serta-merta bisa membatalkannya begitu saja, makanya masa berlakunya dibuat singkat seperti 15m supaya risikonya lebih terkendali.