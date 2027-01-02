# Kuis Formatif Pertemuan 10

## 1. Apa perbedaan `401 Unauthorized` dan `403 Forbidden`?

401 Unauthorized berarti pengguna belum terautentikasi atau token tidak valid. Sedangkan 403 Forbidden berarti pengguna sudah terautentikasi, tetapi tidak memiliki izin untuk mengakses suatu resource.

## 2. Apa fungsi signature pada JWT?

Signature berfungsi untuk memastikan bahwa token tidak diubah oleh pihak lain dan memastikan token dibuat menggunakan secret yang benar.

## 3. Mengapa payload JWT tidak boleh memuat password?

Payload JWT tidak boleh memuat password karena isi JWT dapat dibaca oleh siapa saja yang memiliki token. Hal ini dapat menyebabkan password diketahui pihak lain.

## 4. Mengapa token dikirim pada header `Authorization`, bukan query string?

Token dikirim melalui header Authorization agar tidak mudah terekspos melalui URL, riwayat browser, atau log server.

## 5. Mengapa secret JWT harus dibaca dari environment?

Secret JWT disimpan dalam environment agar tidak ditulis langsung di dalam kode program dan lebih aman dari kebocoran ketika kode dibagikan.

## 6. Apa risiko utama access token berumur sangat lama?

Access token yang berumur sangat lama meningkatkan risiko penyalahgunaan akun jika token dicuri, karena token tersebut masih dapat digunakan untuk mengakses sistem.