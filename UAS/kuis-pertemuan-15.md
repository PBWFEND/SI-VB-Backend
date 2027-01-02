# Kuis Formatif Pertemuan 15

## 1. Mengapa proses produksi berjalan `dist/server.js`, bukan `server.ts`?

Karena `server.ts` masih berupa kode TypeScript, sedangkan Node.js menjalankan hasil build berupa JavaScript. File `dist/server.js` merupakan hasil perubahan dari TypeScript ke JavaScript sehingga lebih cocok digunakan saat produksi.

## 2. Apa fungsi `rewriteRelativeImportExtensions` pada `tsconfig.build.json`?

Pengaturan ini digunakan untuk mengubah ekstensi import relatif TypeScript menjadi ekstensi JavaScript saat proses build. Jadi, file hasil build bisa dijalankan oleh Node.js tanpa masalah ekstensi file.

## 3. Mengapa seluruh masalah konfigurasi dicatat, bukan dilempar satu per satu?

Agar semua kesalahan konfigurasi bisa diketahui sekaligus. Dengan begitu, kita bisa memperbaiki semuanya dalam satu waktu tanpa harus menjalankan aplikasi berkali-kali hanya untuk menemukan kesalahan berikutnya.

## 4. Apa perbedaan keaktifan dan kesiapan serta tindakan platform pada masing-masing?

Keaktifan atau liveness memeriksa apakah aplikasi masih berjalan. Kesiapan atau readiness memeriksa apakah aplikasi sudah siap menerima request. Jika aplikasi tidak aktif, platform bisa memulai ulang aplikasi. Jika aplikasi belum siap, platform sebaiknya menahan request sampai aplikasi siap kembali.

## 5. Mengapa kesiapan mengembalikan `503`, bukan menutup proses?

Karena status `503` menunjukkan bahwa aplikasi sedang belum siap menerima request. Aplikasi tidak perlu langsung dihentikan karena mungkin hanya sedang menunggu database atau layanan lain siap digunakan.

## 6. Apa yang terjadi jika `SIGTERM` diterima tanpa penanganan?

Aplikasi bisa langsung dihentikan tanpa proses penutupan yang aman. Akibatnya, request yang masih berjalan bisa terputus dan koneksi atau sumber daya aplikasi tidak sempat dibersihkan dengan baik.

## 7. Mengapa `npm ci` dipakai pada Dockerfile, bukan `npm install`?

Karena `npm ci` memasang dependency berdasarkan `package-lock.json` dengan versi yang sudah ditentukan. Hasil instalasinya lebih konsisten dan cocok untuk proses build aplikasi di Docker.

## 8. Apa manfaatnya `USER node` pada tahap runtime?

`USER node` membuat aplikasi berjalan menggunakan pengguna biasa, bukan root. Hal ini membantu meningkatkan keamanan karena aplikasi tidak memiliki hak akses administrator di dalam container.

## 9. Mengapa exit code preflight penting bagi pipeline?

Karena pipeline dapat mengetahui apakah pemeriksaan berhasil atau gagal melalui exit code. Exit code `0` berarti berhasil, sedangkan exit code `1` berarti terdapat kesalahan sehingga proses deployment bisa dihentikan.

## 10. Mengapa `DATABASE_URL` disamarkan sebelum dicetak?

Karena `DATABASE_URL` bisa berisi informasi sensitif seperti username, password, atau alamat database. Jika dicetak secara langsung ke log, informasi tersebut bisa diketahui orang lain.