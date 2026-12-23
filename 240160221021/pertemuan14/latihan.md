# Latihan Individu Pertemuan 14

Nama dan NIM: Lintang Azzahra Govarana (240160221021)

Contoh di modul memakai resource buku, di sini disesuaikan dengan peralatan laboratorium.

## 1. Field opsional baru

Modul meminta penerbit pada buku. Untuk peralatan dipakai merek. Skema Prisma, migration, validasi, service, dokumen, contoh, dan test diperbarui. Hasil 41 pass.

## 2. Status 429 pada POST

Status 429 tercantum pada POST /peralatan. Di project ini pembatasan lajunya memang sudah diterapkan sejak Pertemuan 11.

## 3. Contoh ResponsError menjadi INTERNAL

Test tetap 39 pass karena INTERNAL termasuk daftar enum kode error.

## 4. maxLength nama di dokumen menjadi 50

Test tetap 39 pass. Ini berbahaya karena server masih menerima 100 karakter, sehingga client yang percaya dokumen bisa menolak data yang sah. Contoh yang dipakai test terlalu pendek untuk menyentuh batas itu.

## 5. Client dijalankan dua kali

Kedua keluaran sama: status dan urutan langkah tidak berubah.

## 6. DELETE pada dokumen

DELETE /peralatan/{id} didokumentasikan dengan status 204 dan 404. Endpoint-nya sudah ada sejak UTS.

Catatan: nomor 3 dan 4 dijalankan sebelum merek ditambahkan, saat jumlah test 39.
