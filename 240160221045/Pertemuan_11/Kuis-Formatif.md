# Kuis Formatif – Pertemuan 11

## 1. Mengapa query terparameterisasi lebih aman dibandingkan penggabungan teks SQL?
Query terparameterisasi memisahkan perintah SQL dengan data yang dimasukkan pengguna. Dengan demikian, input pengguna tidak mudah dianggap sebagai bagian dari perintah SQL sehingga dapat mengurangi risiko SQL injection.

## 2. Apa tugas utama security header terhadap browser?
Security header memberikan instruksi kepada browser mengenai cara menangani konten dan komunikasi dari server agar risiko serangan tertentu dapat dikurangi.

## 3. Mengapa CORS bukan mekanisme keamanan?
CORS merupakan kebijakan browser yang mengatur akses lintas origin. CORS bukan pengganti autentikasi, otorisasi, maupun validasi pada server.

## 4. Apa tujuan rate limiting pada endpoint login?
Rate limiting membatasi jumlah permintaan login dalam periode tertentu untuk mengurangi percobaan login berulang dan penyalahgunaan endpoint.

## 5. Mengapa error handler tidak boleh mengirim pesan error database kepada client?
Karena pesan error database dapat mengungkap struktur tabel, query, atau informasi internal aplikasi. Client cukup menerima pesan umum, sedangkan detail error dicatat pada log server.

## 6. Mengapa secret harus dibaca dari environment?
Agar informasi rahasia tidak ditulis langsung dalam kode program dan tidak ikut tersimpan dalam repository. Environment variable membantu menjaga kerahasiaan konfigurasi aplikasi.
