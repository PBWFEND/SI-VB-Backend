# Refleksi Penerapan Keamanan API

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-VB

## 1. Mengapa uncaughtException sebaiknya menghentikan proses, sedangkan unhandledRejection tidak selalu?

`uncaughtException` merupakan kondisi ketika terjadi error yang tidak tertangani oleh aplikasi. Error ini dapat menyebabkan kondisi internal aplikasi menjadi tidak konsisten atau tidak dapat dipastikan keamanannya. Jika aplikasi tetap dijalankan setelah mengalami kondisi tersebut, ada kemungkinan proses berikutnya menghasilkan kesalahan yang lebih besar.

Oleh karena itu, ketika `uncaughtException` terjadi, aplikasi sebaiknya mencatat error, melakukan graceful shutdown jika memungkinkan, kemudian menghentikan proses.

Sementara itu, `unhandledRejection` terjadi ketika sebuah Promise mengalami penolakan atau rejection yang tidak ditangani. Kondisi ini tidak selalu berarti seluruh aplikasi mengalami kerusakan atau berada dalam kondisi yang tidak aman.

Karena itu, `unhandledRejection` tetap perlu dicatat dan ditangani, tetapi tidak selalu harus langsung menghentikan proses. Keputusan untuk menghentikan aplikasi perlu mempertimbangkan dampak error terhadap kondisi dan integritas aplikasi.

**Kesimpulan:** `uncaughtException` sebaiknya menghentikan proses karena kondisi aplikasi setelah error tidak dapat dipercaya. Sedangkan `unhandledRejection` tidak selalu mengharuskan proses dihentikan, selama dampaknya masih dapat dikendalikan dan kondisi aplikasi tetap aman.

## 2. Tuliskan satu contoh nilai environment yang salah dan tunjukkan pesan yang muncul saat proses dimulai.

Salah satu contoh konfigurasi environment yang tidak valid adalah penggunaan `JWT_SECRET` dengan panjang kurang dari 16 karakter.

Pada pengujian ini, nilai `JWT_SECRET` diisi dengan `123`, sehingga tidak memenuhi ketentuan panjang minimal 16 karakter.

**Perintah pengujian (PowerShell):**

```powershell
$env:JWT_SECRET="123"; npm run dev
```

**Pesan yang muncul saat proses dimulai:**

```text
============================================================
[ENV_CONFIG_ERROR] Konfigurasi environment tidak valid:
 - JWT_SECRET harus memiliki panjang minimal 16 karakter demi keamanan
============================================================
```

Dari hasil tersebut, aplikasi berhasil mendeteksi konfigurasi yang tidak valid dan menampilkan pesan kesalahan yang menjelaskan penyebabnya.

Server tidak melanjutkan proses startup karena nilai `JWT_SECRET` tidak memenuhi persyaratan keamanan.

**Kesimpulan:** Validasi environment penting dilakukan sebelum server dijalankan agar aplikasi tidak menggunakan konfigurasi yang tidak aman atau tidak sesuai dengan kebutuhan sistem.