# UTS Mini Project Backend — Sistem Informasi Absensi Organisasi

REST API untuk mengelola data kehadiran anggota organisasi. Project menggunakan Node.js, Express 5, Prisma ORM 7, dan SQLite.

## 1. Fitur

- Melihat seluruh data absensi.
- Melihat detail absensi berdasarkan ID.
- Menambahkan data absensi.
- Mengubah sebagian data absensi.
- Menghapus data absensi.
- Validasi seluruh input POST dan PATCH.
- Filter daftar berdasarkan status, misalnya `GET /absensi?status=HADIR`.
- Health check pada `GET /health`.

## 2. Struktur folder

```text
uts-absensi-organisasi/
├── app.ts
├── server.ts
├── client.ts
├── prisma.config.ts
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
├── prisma/
│   └── schema.prisma
└── src/
    ├── routes/
    │   └── absensi.routes.ts
    ├── controller/
    │   └── absensi.controller.ts
    └── service/
        └── absensi.service.ts
```

Folder `generated/`, `node_modules/`, file `.env`, database `.db`, dan migration dibuat oleh perintah instalasi/migrate. Folder `generated/` tidak perlu di-commit; folder `prisma/migrations/` perlu di-commit.

## 3. Persiapan

Disarankan menggunakan Node.js 22 LTS agar kompatibilitas dependency native `better-sqlite3` lebih baik.

Buka terminal VS Code di folder project, lalu jalankan:

```bash
npm install
```

Salin `.env.example` menjadi `.env`. Di Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Buat tabel database dan generate Prisma Client:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Jalankan server:

```bash
npm start
```

Server berjalan di:

```text
http://localhost:3008
```

Mode pengembangan dengan auto-reload:

```bash
npm run dev
```

## 4. Endpoint API

| Method | Endpoint | Fungsi | Status sukses |
|---|---|---|---|
| GET | `/health` | Cek server | 200 |
| GET | `/absensi` | Daftar absensi | 200 |
| GET | `/absensi/:id` | Detail absensi | 200 |
| POST | `/absensi` | Tambah absensi | 201 |
| PATCH | `/absensi/:id` | Ubah sebagian data | 200 |
| DELETE | `/absensi/:id` | Hapus absensi | 204 |

Status yang digunakan: `200` berhasil, `201` berhasil membuat data, `204` berhasil menghapus tanpa body, `400` input tidak valid, `404` data/endpoint tidak ditemukan, dan `500` kesalahan server.

## 5. Contoh pengujian

Contoh berikut dapat dijalankan melalui Postman atau terminal. Untuk Windows PowerShell, `curl.exe` dapat digunakan.

### Health check

```bash
curl.exe -i http://localhost:3008/health
```

### GET semua absensi

```bash
curl.exe -i http://localhost:3008/absensi
```

### POST tambah absensi

```bash
curl.exe -i -X POST http://localhost:3008/absensi -H "Content-Type: application/json" -d "{\"namaAnggota\":\"Rifqie\",\"tanggal\":\"2026-12-21\",\"status\":\"HADIR\",\"keterangan\":\"Hadir tepat waktu\"}"
```

### GET detail (ganti 1 dengan ID hasil POST)

```bash
curl.exe -i http://localhost:3008/absensi/1
```

### PATCH update

```bash
curl.exe -i -X PATCH http://localhost:3008/absensi/1 -H "Content-Type: application/json" -d "{\"status\":\"IZIN\",\"keterangan\":\"Izin kegiatan keluarga\"}"
```

### Filter status

```bash
curl.exe -i "http://localhost:3008/absensi?status=HADIR"
```

Status yang diizinkan: `HADIR`, `IZIN`, `SAKIT`, `ALPA`.

### DELETE

```bash
curl.exe -i -X DELETE http://localhost:3008/absensi/1
```

### Uji validasi gagal (harus 400)

```bash
curl.exe -i -X POST http://localhost:3008/absensi -H "Content-Type: application/json" -d "{\"namaAnggota\":\"\",\"tanggal\":\"tanggal-salah\",\"status\":\"LIBUR\"}"
```

### Uji ID tidak ditemukan (harus 404)

```bash
curl.exe -i http://localhost:3008/absensi/99999
```

## 6. Pembagian tanggung jawab

- **Routes:** menentukan URL dan method HTTP, lalu mengarahkan request ke controller.
- **Controller:** membaca request, memvalidasi input, memilih status code, dan membentuk response JSON.
- **Service:** menjalankan operasi database melalui Prisma Client.
- **Prisma + SQLite:** menyimpan data secara permanen sehingga data tetap ada setelah server dimatikan dan dijalankan kembali.

## 7. Catatan pengumpulan Git

Jangan commit `node_modules/`, `.env`, `generated/`, dan file database `.db`. Commit `prisma/schema.prisma` serta `prisma/migrations/` agar database dapat dibuat ulang.

```bash
git status
git add .
git commit -m "UTS mini project backend absensi organisasi"
git push
```

## 8. Skenario demo presentasi

1. Jalankan `npm start`.
2. Tampilkan `GET /health`.
3. Tampilkan `GET /absensi`.
4. Tambahkan data melalui `POST /absensi` dan tunjukkan status `201`.
5. Tampilkan detail dengan `GET /absensi/:id`.
6. Ubah status melalui `PATCH` dan tunjukkan status `200`.
7. Kirim POST dengan data salah dan tunjukkan status `400`.
8. Cari ID yang tidak ada dan tunjukkan status `404`.
9. Hapus data dan tunjukkan status `204`.
10. Restart server dan tunjukkan data lain yang tersimpan tetap tersedia.

## 9. Referensi

Struktur dan ruang lingkup project mengikuti instruksi UTS Pertemuan 8: Express.js, Prisma ORM, SQLite, CRUD, validasi, pola routes/controller/service, middleware 404, error handler, dan README.
