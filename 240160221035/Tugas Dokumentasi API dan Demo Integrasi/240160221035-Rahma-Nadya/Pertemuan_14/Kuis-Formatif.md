Kuis- Formatif

1. Perbedaan dokumentasi deskriptif dan kontrak API yang dipakai client

- Dokumentasi deskriptif bersifat naratif/penjelasan (ringkasan fitur, contoh penggunaan, catatan manusia) dan tidak otomatis mengikat perilaku runtime.

- Kontrak API yang dipakai client mendefinisikan aturan teknis yang bisa diverifikasi (path, metode, parameter, skema request/response, status code, dan skema error) sebagai acuan integrasi, validasi, atau pengujian otomatis.

2. Fungsi bagian components pada dokumen OpenAPI

Menyimpan definisi yang dapat dipakai ulang (schemas, responses, parameters, securitySchemes, dll.) agar spesifikasi tidak duplikat, lebih mudah dirawat, dan konsisten antar-endpoint.

3. Mengapa parameter minStok bertipe string pada dokumen, padahal service memakainya sebagai angka?

Karena nilai query string di HTTP/URL selalu tiba sebagai teks (string) sebelum di-parse (misalnya minStok=5). Di service/validasi baru dikonversi ke angka (number) dan dicek batas nilainya.

4. Manfaat $ref ketika satu skema dipakai beberapa response

Menghindari duplikasi definisi (misalnya ResponsError), memastikan perubahan format cukup dilakukan di satu tempat, dan menjaga konsistensi struktur antar-status response (400, 401, 404, 429, 500).

5. Mengapa code lebih stabil daripada message sebagai acuan client?

code (seperti VALIDATION_ERROR, NOT_FOUND, INTERNAL) adalah identifier mesin yang semantiknya tetap. message adalah teks untuk manusia yang bisa berubah (typo, lokalisasi, atau penyempurnaan kalimat) tanpa mengubah jenis error.

6. Apa yang diperiksa test unit pada contoh skema?

Memastikan contoh/payload sesuai dengan aturan skema (field wajib ada, tipe data benar, batas nilai/panjang terpenuhi, serta struktur error seperti code dan requestId tidak menyimpang dari kontrak).

7. Mengapa client perlu memetakan /api/buku/1 ke /api/buku/{id}?

Karena dokumen OpenAPI mengindeks path template (/api/buku/{id}), bukan nilai ID aktual saat runtime (/api/buku/1). Pemetaan diperlukan agar client bisa mencocokkan request ke definisi endpoint, parameter, dan response di dokumen.

8. Apa akibatnya jika dokumen dan implementasi menggunakan versi yang berbeda?

Terjadi schema/contract drift: client bisa mengirim payload yang ditolak server, salah menafsirkan status/body response, gagal memvalidasi skema, atau mengandalkan field/error yang sudah tidak sesuai dengan perilaku aktual API.