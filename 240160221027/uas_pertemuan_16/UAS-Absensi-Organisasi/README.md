# UAS — Sistem Informasi Absensi Organisasi

Project backend individual menggunakan Node.js, Express.js 5, TypeScript, Prisma ORM, dan SQLite.

## Fitur
- Registrasi anggota dan login menggunakan JWT.
- Role `ADMIN` dan `ANGGOTA`.
- CRUD data absensi.
- Validasi input menggunakan Zod.
- Error handler terpusat dan `requestId` pada setiap response.
- Logging error berbentuk JSON.
- Test integrasi menggunakan Vitest dan Supertest.
- Dokumentasi API pada `docs/openapi.yaml`.

## Teknologi
- Node.js 22.12 atau lebih baru
- Express.js 5
- TypeScript
- Prisma ORM 6
- SQLite

## 1. Instalasi
Pastikan terminal VS Code berada di folder project ini.

```bash
npm install
```

Salin `.env.example` menjadi `.env`, lalu pastikan isinya seperti berikut:

```env
DATABASE_URL="file:./dev.db"
PORT=3008
JWT_SECRET="ganti_dengan_secret_panjang_minimal_32_karakter"
JWT_EXPIRES_IN="1d"
```

Jangan unggah `.env` ke GitHub.

## 2. Membuat database
```bash
npx prisma generate
npx prisma migrate dev --name init
```

## 3. Menjalankan aplikasi
Mode pengembangan:
```bash
npm run dev
```

Buka `http://localhost:3008/health`.

Mode build:
```bash
npm run typecheck
npm test
npm run build
npm start
```

## 4. Alur penggunaan API
Semua endpoint absensi memerlukan JWT. Registrasi menghasilkan role `ANGGOTA`. Untuk pengujian project, ubah satu pengguna menjadi admin melalui Prisma Studio:

```bash
npx prisma studio
```

Pada tabel `Pengguna`, ubah kolom `role` milik akun penguji menjadi `ADMIN`. Simpan perubahan.

### Registrasi
`POST /auth/register`

```json
{
  "nama": "Rifqie",
  "email": "rifqie@example.com",
  "password": "password123"
}
```

### Login
`POST /auth/login`

```json
{
  "email": "rifqie@example.com",
  "password": "password123"
}
```

Salin `data.token` dari response login. Untuk endpoint absensi, tambahkan header:

`Authorization: Bearer TOKEN_ANDA`

### Endpoint absensi
| Method | Endpoint | Hak akses | Keterangan |
|---|---|---|---|
| GET | `/absensi` | Login | Daftar absensi |
| GET | `/absensi/:id` | Login | Detail absensi |
| POST | `/absensi` | Admin | Tambah absensi |
| PATCH | `/absensi/:id` | Admin | Ubah absensi |
| DELETE | `/absensi/:id` | Admin | Hapus absensi |
| GET | `/health` | Publik | Status API |

Contoh body `POST /absensi`:

```json
{
  "namaAnggota": "Rifqie",
  "tanggal": "2026-12-22",
  "status": "HADIR",
  "keterangan": "Hadir tepat waktu"
}
```

Pilihan status: `HADIR`, `IZIN`, `SAKIT`, `ALPA`.

## 5. Pengujian
Jalankan migrasi database terlebih dahulu, kemudian:

```bash
npm run typecheck
npm test
npm run build
```

Test integrasi mencakup akses tanpa token, membuat dan membaca absensi, serta validasi status yang salah. Hasil yang sebenarnya diperoleh setelah menjalankan perintah harus dicatat pada bagian ini sebelum repository dikumpulkan.

## 6. Arsitektur
- `routes`: mendefinisikan endpoint.
- `controller`: menerima request dan mengirim response.
- `service`: aturan bisnis dan akses database.
- `middleware`: autentikasi, otorisasi, request ID, dan error handler.
- `config`: konfigurasi environment dan Prisma.
- `prisma`: skema database.
- `tests`: pengujian integrasi.
- `docs`: dokumentasi OpenAPI.

Alur request: Client → Route → Middleware/Validasi → Controller → Service → Database → Response.

## 7. Keamanan
- Password disimpan dalam bentuk hash bcrypt.
- Token JWT diverifikasi pada endpoint absensi.
- Role anggota tidak dapat melakukan operasi tulis.
- Secret dibaca dari environment.
- Input diperiksa menggunakan Zod.
- `.env` dan database lokal tidak boleh di-commit.

## 8. Retrospektif
Project ini memisahkan route, controller, service, dan middleware agar tanggung jawab kode lebih mudah dipahami dan diuji. SQLite dipilih untuk memudahkan pengujian lokal. Batasan project saat ini adalah belum menyediakan antarmuka frontend dan belum menerapkan fitur ekspor laporan. Pengembangan berikutnya dapat menambahkan filter rentang tanggal, rekap kehadiran, dan antarmuka pengguna.

## 9. Pemanfaatan AI
AI digunakan sebagai alat bantu penyusunan struktur awal, contoh kode, dan dokumentasi. Seluruh kode, konfigurasi, dan hasil pengujian harus diperiksa serta dijalankan kembali oleh mahasiswa. Hasil test pada README harus diisi berdasarkan pengujian yang benar-benar dilakukan.
