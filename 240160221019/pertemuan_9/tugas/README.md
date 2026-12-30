# Tugas Backend Pertemuan 09 — Perpustakaan & Autentikasi
**Nama : Kikan Khairani**  
**NPM : 240160221019**  
**Kelas : SI - VB**

Project ini adalah REST API sistem Perpustakaan yang dibangun menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite. Project ini mencakup CRUD data buku, transaksi peminjaman, serta sistem autentikasi (Register & Login) dengan hashing password menggunakan `scrypt`.

## Fitur
- **Authentication**: Registrasi dan Login dengan validasi input (termasuk NIM) dan hashing password `scrypt`.
- **Manajemen Buku**: Menambah dan membaca data buku.
- **Transaksi Pinjaman**: Membuat dan mengembalikan pinjaman.
- **Arsitektur Berlapis**: Routes, controller, dan service.
- **Error Handling**: Middleware 404 dan global error handler.

---

## Cara Menjalankan

### Kebutuhan
- Node.js v22 atau lebih baru
- NPM

### Langkah
```powershell
# 1. Install dependencies
npm install

# 2. Siapkan file environment
copy .env.example .env

# 3. Migrasi database
npx prisma migrate dev --name init

# 4. Generate Prisma Client
npx prisma generate

# 5. Jalankan server
npm start
```

Isi `.env`:
```env
DATABASE_URL="file:./dev.db"
PORT=3009
```

Server berjalan di `http://localhost:3009`.

> Jika instalasi Prisma diblokir npm:
> ```powershell
> npm install-scripts approve @prisma/client prisma @prisma/engines esbuild
> npm install
> npx prisma generate
> ```

---

## Hasil Pengujian

Pengujian menggunakan `curl.exe` di PowerShell dengan body JSON berbasis file.

### 1. Register Pengguna
```powershell
curl.exe -i -X POST http://localhost:3009/auth/register -H "Content-Type: application/json" -d "@register.json"
```
Respons:
```http
HTTP/1.1 201 Created
{"message":"Akun berhasil dibuat","data":{"id":1,"nama":"Ayu Lestari","nim":"22001001","email":"ayu@example.test","createdAt":"2026-12-30T14:30:34.612Z"}}
```

### 2. Tambah Buku
```powershell
curl.exe -i -X POST http://localhost:3009/buku -H "Content-Type: application/json" -d "@buku.json"
```
Respons:
```http
HTTP/1.1 201 Created
{"message":"Buku berhasil dibuat","data":{"id":1,"judul":"Bumi","penulis":"Tere Liye","tahun":2014,"stok":5,"createdAt":"2026-12-30T13:52:54.184Z","updatedAt":"2026-12-30T13:52:54.184Z"}}
```

### 3. Ambil Daftar Buku
```powershell
curl.exe -i http://localhost:3009/buku
```
Respons:
```http
HTTP/1.1 200 OK
{"data":[{"id":1,"judul":"Bumi","penulis":"Tere Liye","tahun":2014,"stok":5,"createdAt":"2026-12-30T13:52:54.184Z","updatedAt":"2026-12-30T13:52:54.184Z"}]}
```

### 4. Buat Pinjaman
```powershell
curl.exe -i -X POST http://localhost:3009/pinjaman -H "Content-Type: application/json" -d "@pinjaman.json"
```
Respons:
```http
HTTP/1.1 201 Created
{"message":"Pinjaman berhasil dibuat","data":{"id":1,"bukuId":1,"penggunaId":1,"tanggalPinjam":"2026-12-30T13:56:58.388Z","tanggalKembali":null,"status":"aktif"}}
```

### 5. Kembalikan Pinjaman
```powershell
curl.exe -i -X PATCH http://localhost:3009/pinjaman/1/kembalikan
```
Respons:
```http
HTTP/1.1 200 OK
{"message":"Pinjaman dikembalikan","data":{"id":1,"bukuId":1,"penggunaId":1,"tanggalPinjam":"2026-12-30T13:56:58.388Z","tanggalKembali":"2026-12-30T13:57:21.220Z","status":"selesai"}}
```

### 6. Verifikasi Prisma Studio
```powershell
npx prisma studio
```
Prisma Studio di `http://localhost:5555` menunjukkan:
- **Pengguna**: 1 record
- **Buku**: 1 record
- **Pinjaman**: 1 record (`status: selesai`, `tanggalKembali` terisi)

### Contoh File JSON
- `register.json`: `{"nama":"Ayu Lestari","nim":"22001001","email":"ayu@example.test","password":"password-kuat-123"}`
- `buku.json`: `{"judul":"Bumi","penulis":"Tere Liye","tahun":2014,"stok":5}`
- `pinjaman.json`: `{"bukuId":1,"penggunaId":1}`

---
