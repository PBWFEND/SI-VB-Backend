Kuis- Formatif

1. Mengapa test unit lebih cepat daripada test integrasi?
Test unit menguji fungsi/logika terisolasi di memori tanpa menyalakan server HTTP, koneksi database, middleware penuh, atau I/O jaringan/filesystem. Test integrasi melibatkan banyak lapisan (routing, auth, validasi, DB, soket) sehingga overhead waktu setup dan eksekusinya jauh lebih besar.
2. Apa perbedaan assertion pada code dan pada message?
Assertion pada code (atau status/kode error terstruktur) memeriksa kontrak mesin yang stabil (misalnya VALIDATION_ERROR, CONFLICT, 400, 401). Assertion pada message memeriksa teks manusia yang lebih rentan berubah (typo, lokalisasi, atau pemolesan redaksi)—seperti di latihan conflictError yang tetap lulus saat message diubah selama code tidak berubah.

3. Mengapa app.listen(0) dipakai pada test integrasi?
Port 0 meminta OS mengalokasikan port ephemeral yang kosong secara otomatis. Ini mencegah konflik EADDRINUSE saat beberapa test file atau proses berjalan paralel atau berurutan.

4. Apa manfaat beforeEach dalam menjaga determinisme test?
beforeEach mereset state, mock/stub, fixture, atau data uji ke kondisi awal yang bersih sebelum tiap test jalan. Hasilnya tidak terpengaruh urutan eksekusi maupun sisa mutasi dari test sebelumnya.

5. Mengapa kasus negatif wajib disertakan dalam test suite?
Kasus positif hanya membuktikan "jalur ideal" bekerja, sedangkan bug keamanan, kebocoran data, dan crash paling sering muncul di input tidak valid, token hilang/salah (401), batas panjang (400), atau resource tidak ada (404).

6. Apa akibatnya jika test bergantung pada data yang dibuat test lain?
Muncul test coupling dan flaky tests: gagal satu test bisa memicu rentetan gagal (cascading failure), hasil bisa berubah jika urutan/filter diubah, dan test jadi sulit dijalankan secara terpisah.

7. Apa yang dibuktikan oleh kesamaan antara header X-Request-Id dan requestId pada body?
Correlation ID berhasil dibangkitkan/diteruskan secara konsisten dari middleware/lapisan transport hingga ke handler dan error/response formatter dalam satu siklus request–response yang sama (memudahkan tracing dan debugging log).

8. Mengapa npm run typecheck tetap dijalankan ketika seluruh test sudah lulus?
Runtime test hanya mengeksekusi jalur kode yang benar-benar terpanggil saat pengujian; typecheck memverifikasi seluruh tipe, kontrak antarmuka, dan cabang kode yang belum ter-cover test agar tidak ada kesalahan tipe tersembunyi saat build atau refactor.