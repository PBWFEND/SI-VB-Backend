# Refleksi Pertemuan 11 – Keamanan API

Pada pertemuan 11 ini saya mempelajari berbagai penerapan keamanan API, mulai dari validasi input, penggunaan query terparameterisasi, security header menggunakan Helmet, pengaturan CORS, rate limiting, pembatasan ukuran request body, hingga error handling.

Melalui pengerjaan mini project dan latihan pengujian, saya memahami bahwa keamanan API tidak cukup hanya mengandalkan satu mekanisme. Setiap lapisan keamanan memiliki fungsi yang berbeda dan saling melengkapi untuk melindungi aplikasi dari berbagai risiko.

Saya juga memperoleh pemahaman bahwa input yang valid belum tentu menjamin suatu aktivitas aman. Oleh karena itu, diperlukan autentikasi, otorisasi, pembatasan request, serta pengelolaan data yang aman.

Selama proses pengujian, saya mencoba beberapa skenario seperti mengirimkan input yang tidak valid, melakukan request berulang, menguji origin yang tidak terdaftar, dan mengirimkan request dengan ukuran melebihi batas. Dari pengujian tersebut, saya dapat memahami bagaimana API memberikan respons sesuai dengan aturan keamanan yang diterapkan.

**Hal yang saya pelajari:**
- Memahami fungsi masing-masing lapisan keamanan API.
- Mengetahui pentingnya validasi input sebelum data diproses.
- Memahami fungsi CORS dan keterbatasannya.
- Mengetahui cara membatasi request menggunakan rate limiting.
- Memahami pentingnya error handling agar informasi internal tidak terekspos.

**Hal yang perlu ditingkatkan:**

Saya perlu lebih memahami konfigurasi keamanan API, memperdalam pengujian pada setiap endpoint, serta meningkatkan kemampuan dalam mengidentifikasi dan menangani potensi kerentanan keamanan.

**Kesimpulan:**

Pertemuan ini memberikan pemahaman bahwa keamanan API harus diterapkan secara berlapis dan diuji secara berkala agar aplikasi dapat berjalan dengan lebih aman dan terkontrol.
