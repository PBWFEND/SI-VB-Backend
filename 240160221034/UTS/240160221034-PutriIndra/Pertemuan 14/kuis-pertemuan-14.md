# Kuis Formatif Pertemuan 14

## 1. Apa perbedaan dokumentasi deskriptif dan kontrak API yang dipakai klien?

Dokumentasi deskriptif menjelaskan cara kerja dan fungsi API. Sedangkan kontrak API berisi aturan yang harus diikuti oleh klien dan server, seperti alamat endpoint, data yang dikirim, dan hasil yang diterima.

## 2. Apa fungsi bagian `components` pada dokumen OpenAPI?

Bagian `components` digunakan untuk menyimpan bagian yang bisa dipakai berulang kali, seperti schema, parameter, dan response. Jadi, kita tidak perlu menulis hal yang sama berkali-kali.

## 3. Mengapa parameter `minStok` bertipe `string` pada dokumen, padahal layanan memakainya sebagai angka?

Karena data yang dikirim melalui URL awalnya berbentuk teks. Jadi, server perlu mengubahnya menjadi angka terlebih dahulu sebelum digunakan untuk mencari buku berdasarkan stok.

## 4. Apa manfaatnya `$ref` ketika satu skema beberapa kali dipakai pada response?

`$ref` digunakan untuk memanggil schema yang sudah dibuat sebelumnya. Dengan begitu, kita tidak perlu menulis schema yang sama berulang kali dan dokumentasi menjadi lebih rapi.

## 5. Mengapa `code` lebih stabil daripada `message` sebagai acuan klien?

Karena `code` digunakan sebagai tanda jenis error dan nilainya lebih tetap. Sedangkan `message` adalah kalimat penjelasan yang bisa berubah sewaktu-waktu.

## 6. Apa yang diperiksa test unit pada contoh skema?

Test unit memeriksa apakah isi skema OpenAPI sudah sesuai, seperti versi, daftar endpoint, method, parameter, dan response API.

## 7. Mengapa klien perlu memetakan `/api/buku/1` ke `/api/buku/{id}`?

Karena `/api/buku/1` adalah alamat untuk mengambil buku dengan ID 1. Sedangkan `/api/buku/{id}` adalah pola alamat yang digunakan dalam dokumentasi untuk berbagai ID buku.

## 8. Apa akibatnya jika dokumen dan implementasi menggunakan versi yang berbeda?

Dokumentasi bisa tidak sesuai dengan API yang sebenarnya. Akibatnya, klien bisa salah mengirim request atau kesulitan membaca response dari server.