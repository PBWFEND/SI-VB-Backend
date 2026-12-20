# Latihan Individu – Keamanan API

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-VB

## Deskripsi
Project ini merupakan latihan individu untuk menerapkan beberapa aspek keamanan pada REST API menggunakan Node.js, Express, Prisma, dan SQLite.

Pada latihan ini dilakukan penambahan rate limiting, validasi input, pengaturan CORS, serta penggunaan Helmet untuk meningkatkan keamanan HTTP response.

## Fitur Keamanan

### 1. Rate Limiting
Menggunakan library `express-rate-limit` untuk membatasi jumlah permintaan pada endpoint `POST /api/buku`.

Konfigurasi:
- Batas permintaan: 3 kali.
- Periode waktu: 15 menit.
- Jika batas terlampaui, server memberikan respons `429 Too Many Requests`.

### 2. Validasi Input
Menambahkan validasi panjang minimal pada field `judul` buku.

Ketentuan:
- Judul wajib memiliki minimal 3 karakter setelah spasi di awal dan akhir dihapus.
- Jika judul kurang dari 3 karakter, server memberikan respons `400 Bad Request`.

### 3. CORS
Mengatur daftar Origin yang diperbolehkan mengakses API.

Origin yang diizinkan:
- `http://localhost:5173`

Jika terdapat permintaan preflight (`OPTIONS`) dari Origin yang tidak terdaftar, server memberikan respons `403 Forbidden` dan tidak mengirimkan header `Access-Control-Allow-*`.

### 4. Helmet
Menggunakan library `helmet` untuk menambahkan HTTP security headers pada respons server, seperti:
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

Helmet digunakan sebagai salah satu lapisan perlindungan keamanan pada aplikasi.

## Instalasi dan Menjalankan Project

1. Install seluruh dependency:

   ```bash
   npm install
   ```

2. Generate Prisma Client:

   ```bash
   npx prisma generate
   ```

3. Pastikan file `.env` sudah tersedia dan konfigurasi database sudah sesuai.

4. Jalankan server:

   ```bash
   npm run dev
   ```

## Pengujian

Seluruh pengujian dilakukan menggunakan CMD dengan `curl.exe`.

### 1. Pengujian Rate Limiting

Endpoint yang diuji:

`POST http://localhost:3000/api/buku`

Permintaan dikirim sebanyak 4 kali menggunakan akun dengan role `staf`.

Hasil pengujian:

| Permintaan | Status | Hasil |
|---|---|---|
| Request ke-1 | 201 Created | Buku berhasil ditambahkan |
| Request ke-2 | 201 Created | Buku berhasil ditambahkan |
| Request ke-3 | 201 Created | Buku berhasil ditambahkan |
| Request ke-4 | 429 Too Many Requests | Permintaan ditolak |

Pada request ke-4, server memberikan pesan:

```json
{
  "message": "Terlalu banyak permintaan. Coba lagi dalam 15 menit."
}
```

Hasil tersebut menunjukkan bahwa rate limiting berhasil membatasi permintaan maksimal 3 kali dalam periode 15 menit.

### 2. Pengujian Validasi Panjang Judul

Pengujian dilakukan dengan mengirimkan data buku yang memiliki judul `AB`.

Perintah pengujian:

```bash
curl.exe -i -X POST http://localhost:3000/api/buku -H "Content-Type: application/json" -H "Authorization: Bearer %TOKEN%" -d "{\"judul\":\"AB\",\"penulis\":\"Pengujian\",\"tahun\":2026,\"stok\":5}"
```

Hasil pengujian setelah validasi diperbaiki:

- Status: `400 Bad Request`
- Pesan respons:

```json
{
  "message": "Judul minimal 3 karakter"
}
```

Hasil tersebut menunjukkan bahwa server berhasil menolak judul yang kurang dari 3 karakter.

### 3. Pengujian CORS dari Origin Tidak Terdaftar

Pengujian dilakukan menggunakan metode `OPTIONS` dengan Origin yang tidak termasuk dalam daftar izin.

Origin yang digunakan:

`https://tidak-terdaftar.example`

Perintah pengujian:

```bash
curl.exe -i -X OPTIONS http://localhost:3000/api/buku -H "Origin: https://tidak-terdaftar.example" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: Content-Type, Authorization"
```

Hasil pengujian:

- Status: `403 Forbidden`
- Pesan respons:

```json
{
  "message": "Origin tidak diizinkan"
}
```

Server tidak mengirimkan header:
- `Access-Control-Allow-Origin`
- `Access-Control-Allow-Methods`
- `Access-Control-Allow-Headers`

Sementara itu, header keamanan dari Helmet tetap muncul pada respons.

Hasil tersebut menunjukkan bahwa permintaan preflight dari Origin yang tidak terdaftar berhasil ditolak.

## Kesimpulan

Berdasarkan pengujian yang telah dilakukan, fitur rate limiting, validasi panjang judul, pengaturan CORS, dan penggunaan Helmet sudah diterapkan pada project.

Hasil pengujian menunjukkan bahwa server mampu membatasi permintaan berulang, menolak input judul yang tidak memenuhi ketentuan, serta menolak permintaan preflight dari Origin yang tidak diizinkan.