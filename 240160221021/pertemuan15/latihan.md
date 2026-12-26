# Latihan Individu Pertemuan 15

Nama dan NIM: Lintang Azzahra Govarana (240160221021)

## 1. Preflight tanpa dan dengan NODE_ENV=production

Tanpa NODE_ENV: lingkungan development, lulus. Dengan production: lulus juga, karena DATABASE_URL tersedia di .env. Saat DATABASE_URL dikosongkan dan PORT salah, preflight gagal dengan exit code 1.

## 2. Preflight production tanpa dist

Gagal dengan pesan dist/server.js belum ada. Di production yang dijalankan adalah hasil build, jadi tanpa dist server tidak bisa menyala.

## 3. PORT 70000

Pesan: PORT harus bilangan bulat 1 sampai 65535. Diuji bersamaan dengan DATABASE_URL kosong, kedua masalah muncul sekaligus.

## 4. SIGTERM saat request diproses

Request tetap dijawab 401 (password sengaja salah), lalu server berhenti dengan exit code 0. Di Windows sinyal dipicu lewat IPC.

## 5. Variabel baru

Ditambahkan SHUTDOWN_TIMEOUT_MS pada konfigurasi, .env.example, dan README. CORS_ORIGIN sudah ada sejak Pertemuan 11.

## 6. Docker dan batas penutupan 1 ms

Docker build tidak dijalankan karena Docker belum terpasang, jadi ukuran image tidak dicatat. Batas 1 ms diuji lewat SHUTDOWN_TIMEOUT_MS: server dihentikan paksa, request terputus, exit code 1. Risikonya, client dengan request lambat tidak mendapat jawaban dan tidak tahu apakah datanya sudah tersimpan.
