# Latihan Individu Pertemuan 12 - Lintang Azzahra Govarana 240160221021

## 1. GET by id memakai NOT_FOUND
GET /peralatan/999999 dengan token menghasilkan 404 dan kode NOT_FOUND (uji-p12.ts lolos).

## 2. Kode error baru
Ditambahkan UNAUTHORIZED, FORBIDDEN, dan TOO_MANY_REQUESTS beserta fungsi pembuatnya di src/errors/app-error.ts.
Semuanya dipetakan oleh src/errors/error-handler.ts. Contoh: akun bukan staf melakukan POST /peralatan, hasilnya 403 FORBIDDEN.

## 3. LOG_LEVEL=warn dibanding info dan debug
Pada info tercatat: server berjalan, request selesai, request ditolak, dan pesan penghentian.
Pada warn hanya request ditolak yang tercatat. Baris info hilang karena tingkatnya di bawah ambang.
Belum ada pesan tingkat debug di kode ini, jadi keluaran debug sama dengan info.

## 4. Redaksi password
uji-p12.ts mencatat field password dan token. Keluarannya [REDACTED] dan nilai asli tidak muncul.
Batasan: redaksi hanya memeriksa nama field, bukan isi teks pesan.

## 5. uncaughtException dan unhandledRejection
Setelah uncaughtException, eksekusi terputus di tengah jalan sehingga keadaan proses tidak bisa dipercaya.
Karena itu koneksi database ditutup lalu proses dihentikan. unhandledRejection sering berasal dari satu operasi
async yang gagal, jadi di project ini dicatat dan server tetap berjalan. Tetap harus diperbaiki karena
menandakan ada Promise yang tidak ditangani.

## 6. Nilai environment yang salah
PORT=abc membuat server berhenti saat start dengan pesan:
Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
