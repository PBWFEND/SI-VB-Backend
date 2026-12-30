# Latihan Individu – Pertemuan 11

## 1. Penerapan Rate Limiting pada POST /api/buku

Rate limiting diterapkan untuk membatasi jumlah request pada endpoint POST `/api/buku`, yaitu maksimal 5 request dalam 1 menit.

**Hasil pengujian:**
- Request pertama sampai kelima mendapatkan HTTP 400 karena data pengujian tidak lengkap.
- Request keenam mendapatkan HTTP 429 (Too Many Requests).

**Kesimpulan:** Rate limiting berhasil membatasi request setelah melewati batas yang ditentukan.

## 2. Validasi Panjang Minimum Judul Buku

Validasi diterapkan agar judul buku harus berupa teks dengan panjang minimal 3 karakter.

**Hasil pengujian:**
Input judul `AB` mendapatkan HTTP 400 dengan pesan `Judul minimal 3 karakter`.

**Kesimpulan:** Validasi berhasil menolak judul yang tidak memenuhi panjang minimum.

## 3. Pengujian CORS dengan Origin Tidak Terdaftar

CORS digunakan untuk mengatur origin yang diperbolehkan membaca respons API melalui browser.

**Hasil pengujian:**
Request dari origin `http://contoh-tidak-terdaftar.com` mendapatkan HTTP 200, tetapi tidak memperoleh header `Access-Control-Allow-Origin`.

**Kesimpulan:** Server tetap dapat memproses request, tetapi browser tidak mengizinkan JavaScript dari origin tersebut membaca respons.

## 4. Mengapa Helmet Tidak Dapat Mencegah SQL Injection?

Helmet berfungsi menambahkan HTTP security headers untuk membantu melindungi aplikasi dari sejumlah risiko keamanan pada sisi browser.

Helmet tidak dirancang untuk memvalidasi input atau mengamankan query database. SQL injection perlu dicegah melalui penggunaan parameterized query dan pengelolaan query database yang aman.

Pada mini project ini, pengelolaan database menggunakan Prisma ORM sehingga input tidak digabungkan secara langsung ke dalam string SQL.

## 5. Contoh Skenario yang Tidak Dapat Diselesaikan oleh Input Filter

Salah satu contohnya adalah penyalahgunaan akun menggunakan kredensial pengguna yang sah. Input dapat memiliki format valid sehingga lolos dari pemeriksaan input, tetapi aktivitas akun tetap dapat disalahgunakan.

**Mitigasi yang dapat diterapkan:**
- Menggunakan autentikasi yang kuat.
- Menerapkan pembatasan percobaan login.
- Menggunakan otorisasi berdasarkan role.
- Memantau aktivitas melalui audit log.
- Menerapkan autentikasi tambahan jika diperlukan.

**Kesimpulan:** Input validation penting, tetapi tidak cukup untuk melindungi seluruh aspek keamanan API. Dibutuhkan beberapa lapisan keamanan yang saling melengkapi.
