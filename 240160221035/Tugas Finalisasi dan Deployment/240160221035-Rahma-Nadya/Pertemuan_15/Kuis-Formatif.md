Kuis- Formatif

1. Mengapa proses production menjalankan dist/server.js, bukan server.ts?
server.ts masih berupa TypeScript mentah yang perlu dikompilasi dulu. Menjalankan dist/server.js membuat start-up lebih cepat, tidak bergantung pada transpiler runtime (seperti tsx), meminimalkan overhead memori/CPU, dan mencegah dev dependencies ikut tereksekusi di production.

2. Apa fungsi rewriteRelativeImportExtensions pada tsconfig.build.json?
Mengubah ekstensi relative import saat kompilasi (misalnya dari .ts/.tsx atau sesuai aturan modul) menjadi ekstensi JS yang valid di output dist/, sehingga import tetap bisa di-resolve oleh Node.js di runtime tanpa mengubah kode sumber.

3. Mengapa seluruh masalah konfigurasi dicatat, bukan dilempar satu per satu?
Agar developer/operator bisa melihat semua kesalahan env sekaligus dalam satu kali run (misalnya PORT salah dan DATABASE_URL kosong), bukan bolak-balik restart hanya untuk menemukan satu error demi satu error.

4. Apa perbedaan liveness dan readiness beserta tindakan platform pada masing-masing?

Liveness (/health): mengecek apakah proses aplikasi masih hidup/responsif. Jika gagal, platform (seperti Kubernetes/Docker orchestrator) akan me-restart container.

Readiness (/ready): mengecek apakah aplikasi siap menerima traffic (misalnya koneksi DB/dependensi siap). Jika gagal, platform akan mengeluarkan pod/instance dari load balancer (menghentikan routing traffic) tanpa langsung me-restart proses.

5. Mengapa readiness mengembalikan 503, bukan menutup proses?
Ketidaksiapan dependensi (misalnya DB sedang restart atau jaringan sementara turun) bisa bersifat sementara. Mengembalikan 503 Service Unavailable memberi sinyal ke load balancer untuk menahan traffic sambil menunggu pulih; menutup proses justru bisa memicu restart loop atau memperparah beban.

6. Apa yang terjadi jika SIGTERM diterima tanpa penanganan?
Node.js akan langsung menghentikan proses secara tiba-tiba (default signal handling), sehingga request yang sedang berjalan bisa terputus di tengah, koneksi DB/file tidak tertutup rapi, dan in-flight transaksi berisiko gagal atau tidak konsisten.

7. Mengapa npm ci dipakai pada Dockerfile, bukan npm install?
npm ci menginstal dependensi secara deterministik langsung dari package-lock.json (menghapus/mengganti node_modules bersih), lebih cepat di CI/build, dan gagal jika lockfile tidak sinkron dengan package.json—mencegah drift versi antar-lingkungan.

8. Apa manfaat USER node pada tahap runtime?
Menerapkan prinsip least privilege (menjalankan proses sebagai non-root). Jika terjadi celah RCE di aplikasi, penyerang tidak langsung mendapat akses root di dalam container.

9. Mengapa exit code preflight penting bagi pipeline?
Pipeline CI/CD dan deployment script bergantung pada exit code (0 = sukses, non-zero = gagal) untuk memutuskan apakah tahap berikutnya (build, push image, deploy) boleh lanjut atau harus dihentikan otomatis.

10. Mengapa DATABASE_URL disamarkan sebelum dicetak?
Karena DATABASE_URL sering memuat kredensial sensitif (username, password, token). Menyamarkannya (seperti samarkanDatabaseUrl di src/config/env.ts) mencegah kebocoran rahasia ke log aplikasi, stdout, atau sistem monitoring.