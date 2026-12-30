# Prak Backend Pertemuan 09 — Authentication, Buku, dan Pinjaman + NIM
**Nama : Kikan Khairani**  
**NPM : 240160221019**  
**Kelas : SI - VB**

Project ini mengimplementasikan sistem autentikasi (Register & Login) beserta pengelolaan data **Buku** dan **Pinjaman** menggunakan Express.js, TypeScript, Prisma, dan SQLite. Fitur mencakup validasi input, hashing password dengan `scrypt`, proteksi data sensitif, serta manajemen stok dan status peminjaman.

---

## Prasyarat

- Node.js v22.12.0 atau lebih baru
- NPM

---

## Cara Menjalankan

### 1. Install Dependencies
```powershell
npm install
```

### 2. Konfigurasi Environment
File `.env`:
```env
DATABASE_URL="file:./dev.db"
PORT=3009
```

### 3. Migrasi Database & Generate Prisma Client
```powershell
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Jalankan Server
```powershell
npm run dev
```
Server berjalan di `http://localhost:3009`.

---

## Hasil Pengujian

```powershell
PS C:\Users\Hp\Desktop\240160221019-Kikan-Khairani\240160221019\pertemuan_9\latihan_individu> curl.exe -i -X POST http://localhost:3009/auth/register -H "Content-Type: application/json" -d "@body.json"
HTTP/1.1 201 Created
{"message":"Akun berhasil dibuat","data":{"id":1,"nama":"Ayu Lestari","email":"ayu@example.test","createdAt":"2026-12-30T13:52:11.933Z"}}

PS C:\Users\Hp\Desktop\240160221019-Kikan-Khairani\240160221019\pertemuan_9\latihan_individu> curl.exe -i -X POST http://localhost:3009/buku -H "Content-Type: application/json" -d "@buku.json"
HTTP/1.1 201 Created
{"message":"Buku berhasil dibuat","data":{"id":1,"judul":"Bumi","penulis":"Tere Liye","tahun":2014,"stok":5,"createdAt":"2026-12-30T13:52:54.184Z","updatedAt":"2026-12-30T13:52:54.184Z"}}

PS C:\Users\Hp\Desktop\240160221019-Kikan-Khairani\240160221019\pertemuan_9\latihan_individu> curl.exe -i http://localhost:3009/buku
HTTP/1.1 200 OK
{"data":[{"id":1,"judul":"Bumi","penulis":"Tere Liye","tahun":2014,"stok":5,"createdAt":"2026-12-30T13:52:54.184Z","updatedAt":"2026-12-30T13:52:54.184Z"}]}

PS C:\Users\Hp\Desktop\240160221019-Kikan-Khairani\240160221019\pertemuan_9\latihan_individu> curl.exe -i -X POST http://localhost:3009/pinjaman -H "Content-Type: application/json" -d "@pinjaman.json"
HTTP/1.1 201 Created
{"message":"Pinjaman berhasil dibuat","data":{"id":1,"bukuId":1,"penggunaId":1,"tanggalPinjam":"2026-12-30T13:56:58.388Z","tanggalKembali":null,"status":"aktif"}}

PS C:\Users\Hp\Desktop\240160221019-Kikan-Khairani\240160221019\pertemuan_9\latihan_individu> curl.exe -i -X PATCH http://localhost:3009/pinjaman/1/kembalikan
HTTP/1.1 200 OK
{"message":"Pinjaman dikembalikan","data":{"id":1,"bukuId":1,"penggunaId":1,"tanggalPinjam":"2026-12-30T13:56:58.388Z","tanggalKembali":"2026-12-30T13:57:21.220Z","status":"selesai"}}
```

Verifikasi data melalui Prisma Studio (`npx prisma studio`, `http://localhost:5555`) menunjukkan tabel **Pengguna** (1), **Buku** (1), dan **Pinjaman** (1) dengan `status: selesai` serta `tanggalKembali` terisi.

---

