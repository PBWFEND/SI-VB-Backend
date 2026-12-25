Kuis Formatif 
1. Mengapa Express 5 tidak memerlukan try/catch pada setiap handler async?
Express 5 secara bawaan meneruskan rejection dari promise / handler async ke error middleware terpusat (next(err)).

Di Express 4, promise yang reject bisa tidak tertangkap dan memicu unhandled rejection, sehingga kode penuh boilerplate try/catch.

2. Apa perbedaan error operasional dan error pemrograman, serta bagaimana masing-masing diperlakukan?
Error operasional: kondisi gagal yang wajar terjadi saat runtime (input/JSON tidak valid, data tidak ditemukan / 404, konflik unik / 409, timeout koneksi). Perlakuannya: dipetakan ke respons HTTP terstruktur (4xx/5xx yang aman) dan dicatat di log (warn/error) tanpa membocorkan detail internal.

Error pemrograman: bug pada kode sendiri (TypeError, ReferenceError, akses properti undefined, invariant gagal). Perlakuannya: dicatat sebagai error lengkap (termasuk konteks/stack di sisi server), dikembalikan sebagai 500 generik ke klien, dan pada kasus parah/tidak pulih bisa memicu restart proses.

3. Mengapa status HTTP harus berbeda antara validasi gagal dan kegagalan server?
Validasi gagal (400 / 422): masalah ada pada request klien—klien perlu memperbaiki input dan tidak sebaiknya langsung melakukan retry buta.

Kegagalan server (500 / 503): masalah ada di sisi server/dependensi—memungkinkan klien, load balancer, atau monitoring membedakan client error dari incident infrastruktur serta menerapkan retry/alerting yang tepat.

4. Mengapa kode error dipisahkan dari pesan error?
Kode error (misalnya VALIDATION_ERROR, NOT_FOUND) bersifat stabil dan ramah mesin untuk branching di frontend/API consumer serta agregasi metrik.

Pesan error ditujukan untuk pembacaan manusia dan dapat berubah (bahasa, redaksi, detail kontekstual) tanpa merusak kontrak integrasi.

5. Mengapa log sebaiknya ditulis sebagai JSON per baris?
Format NDJSON / JSON Lines mudah di-parse oleh log aggregator dan alat CLI (jq, grep, SIEM) tanpa harus menulis parser regex yang rapuh.

Setiap baris berdiri sendiri dengan field konsisten (timestamp, level, requestId, durationMs), sehingga streaming dan indexing tetap aman meski ada stack trace atau multiline di dalam field.

6. Mengapa nilai konfigurasi yang salah sebaiknya menghentikan proses?
Menerapkan prinsip fail-fast: lebih baik gagal jelas saat startup (seperti PORT="abc" di env.ts) daripada boot setengah jalan lalu rusak acak di tengah traffic produksi.

Mencegah silent misconfiguration (misalnya salah database URL atau secret kosong) yang bisa merusak data atau menurunkan keamanan.

7. Apa manfaat X-Request-Id saat menelusuri kegagalan?
Menjadi kunci korelasi tunggal antara respons yang diterima klien, header di reverse proxy, log akses (request selesai), dan log error (request ditolak).

Mempercepat debugging pada traffic padat karena tim tidak perlu menebak-nebak baris log berdasarkan timestamp saja.

8. Mengapa koneksi database perlu ditutup saat proses dihentikan?
Saat graceful shutdown (SIGINT/SIGTERM), menutup pool/koneksi (misalnya prisma.$disconnect()) mencegah connection leak, lock yang menggantung, dan transaksi yang terpotong tidak bersih.

Membantu database maupun process manager membebaskan slot koneksi lebih cepat agar instans baru bisa naik tanpa kehabisan kuota koneksi.