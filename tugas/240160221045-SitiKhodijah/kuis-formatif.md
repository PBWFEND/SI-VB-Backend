# KUIS FORMATIF P12 – KETAHANAN OPERASIONAL

**Nama:** Siti Khodijah
**NIM:** 240160221045

### 1. Mengapa Express 5 tidak memerlukan try/catch pada setiap handler async?

Express 5 secara otomatis meneruskan Promise yang mengalami penolakan (rejected Promise) dari handler async ke error-handling middleware. Dengan demikian, penanganan error dapat dilakukan secara terpusat tanpa harus menambahkan try/catch pada setiap handler.

### 2. Apa perbedaan error operasional dan error pemrograman, serta bagaimana masing-masing diperlakukan?

Error operasional merupakan kesalahan yang dapat diperkirakan terjadi saat aplikasi berjalan, seperti data tidak ditemukan, input tidak valid, atau autentikasi gagal. Error ini ditangani dengan pesan yang sesuai dan status HTTP yang tepat.

Error pemrograman merupakan kesalahan akibat bug atau kesalahan implementasi kode. Error ini perlu dicatat secara detail melalui log untuk membantu proses perbaikan, sementara respons kepada pengguna tetap menggunakan pesan umum agar informasi internal tidak bocor.

### 3. Mengapa status HTTP harus berbeda antara validasi gagal dan kegagalan server?

Karena keduanya menunjukkan jenis masalah yang berbeda. Validasi gagal biasanya menggunakan HTTP 400 karena permintaan pengguna tidak memenuhi ketentuan. Sementara kegagalan server menggunakan HTTP 500 karena terjadi masalah internal pada aplikasi. Perbedaan ini memudahkan identifikasi dan penanganan masalah.

### 4. Mengapa kode error dipisahkan dari pesan error?

Kode error digunakan sebagai identitas yang konsisten untuk setiap jenis kesalahan sehingga mudah diproses oleh aplikasi atau client. Pesan error digunakan untuk memberikan penjelasan kepada pengguna. Pemisahan ini membuat sistem lebih mudah dikembangkan dan pesan dapat diubah tanpa mengubah identitas error.

### 5. Mengapa log sebaiknya ditulis sebagai JSON per baris?

Format JSON memiliki struktur yang konsisten sehingga mudah dibaca, dicari, difilter, dan dianalisis oleh sistem pemantauan log. Satu baris untuk satu kejadian juga memudahkan proses pengolahan log secara otomatis.

### 6. Mengapa nilai konfigurasi yang salah sebaiknya menghentikan proses?

Agar aplikasi tidak berjalan menggunakan konfigurasi yang tidak valid dan menimbulkan masalah lebih lanjut. Dengan menghentikan proses sejak awal, kesalahan konfigurasi dapat segera diketahui dan diperbaiki sebelum aplikasi menerima permintaan pengguna.

### 7. Apa manfaat X-Request-Id saat menelusuri kegagalan?

X-Request-Id merupakan identitas unik untuk setiap request. ID ini membantu menghubungkan permintaan pengguna dengan catatan log yang berkaitan, sehingga proses penelusuran error menjadi lebih mudah, terutama ketika banyak request terjadi secara bersamaan.

### 8. Mengapa koneksi database perlu ditutup saat proses dihentikan?

Agar koneksi database dilepaskan dengan benar dan tidak meninggalkan resource yang masih digunakan. Proses ini merupakan bagian dari graceful shutdown, sehingga aplikasi dapat berhenti secara terkontrol dan mengurangi risiko gangguan atau resource yang terbuang.
