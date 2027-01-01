# BookSpace – Keamanan API & Hardening Backend

**NIM:** 240160221035

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku menggunakan Node.js, Express.js, TypeScript, Prisma ORM, dan SQLite. Pada **Pertemuan 11**, project ini diperkuat dengan penerapan lapisan keamanan API meliputi input validation konsisten, query terparameterisasi, security header menggunakan Helmet, CORS selektif, rate limiting, pembatasan ukuran body, serta error handler yang tidak membocorkan detail internal.

## Deskripsi Project

BookSpace menyediakan fitur CRUD data buku (`GET`, `POST`, `PUT`, `DELETE` pada `/api/buku`) serta autentikasi dan otorisasi berbasis JWT (`POST /api/auth/register` dan `POST /api/auth/login`). Pada Pertemuan 11, fokus utama diarahkan pada pengamanan endpoint dan konfigurasi middleware agar aplikasi lebih tahan terhadap input tidak valid, injeksi SQL, penyalahgunaan frekuensi request, payload berukuran besar, serta kebocoran informasi internal.

## Teknologi yang Digunakan

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JSON Web Token (jsonwebtoken)
- bcryptjs
- Helmet
- CORS
- Rate Limit Middleware

## Struktur Project

```text
Pertemuan_11/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── controller/
│   │   ├── auth.controller.ts
│   │   └── buku.controller.ts
│   ├── lib/
│   │   └── prisma.ts
│   ├── middleware/
│   │   └── auth.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── buku.routes.ts
│   ├── service/
│   │   ├── auth.service.ts
│   │   └── buku.service.ts
│   └── index.ts
├── .env.example
├── .gitignore
├── prisma.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## Cara Menjalankan Project

**1. Buka Folder Project**

Buka terminal PowerShell pada folder project `Pertemuan_11`.

**2. Install Dependencies**

```bash
npm install
```

**3. Siapkan File Environment**

Pastikan file `.env` sudah dikonfigurasi dengan variabel yang dibutuhkan (seperti `DATABASE_URL`, `JWT_SECRET`, dan `JWT_EXPIRES_IN`).

**4. Jalankan Migrasi & Generate Prisma Client**

```bash
npx prisma migrate dev
npx prisma generate
```

**5. Jalankan Server**

```bash
npm run dev
```

Server berjalan di:

```text
http://localhost:3000
```

## Lapisan Keamanan yang Diterapkan

**1. Input validation konsisten**

Memvalidasi payload request secara seragam dan mengembalikan status `400 Bad Request` beserta pesan yang jelas saat data tidak sesuai aturan.

**2. Query terparameterisasi**

Menggunakan Prisma ORM dengan parameter terikat sehingga karakter atau frasa SQL pada input diperlakukan sebagai data literal, bukan perintah SQL yang dieksekusi langsung.

**3. Helmet**

Menambahkan HTTP security headers pada respons server untuk membantu mitigasi risiko sisi klien seperti MIME-type sniffing dan clickjacking.

**4. CORS selektif**

Membatasi origin yang diizinkan mengakses resource lintas-asal sehingga origin di luar daftar yang diizinkan tidak memperoleh izin akses bebas.

**5. Rate limiting**

Membatasi jumlah request dalam jendela waktu tertentu (RateLimit / `429 Too Many Requests`) untuk mencegah banjir request berulang atau percobaan akses berlebihan.

**6. Batas ukuran body**

Membatasi ukuran payload JSON yang masuk ke server (`413 Payload Too Large`) agar request berukuran terlalu besar ditolak sejak tahap parsing body.

**7. Error handler aman**

Menangani route yang tidak ditemukan (`404 Not Found`) dan error aplikasi dengan pesan ringkas tanpa membocorkan detail internal seperti stack trace, path direktori lokal, atau struktur database.

## Script & Hasil Pengujian Keamanan API

Pengujian dilakukan menggunakan `curl.exe` melalui terminal PowerShell pada `http://localhost:3000`.

| No. | Lapisan Keamanan | Endpoint / Perintah Uji | Status Code | Hasil |
|---|---|---|---|---|
| 1 | Input validation konsisten | POST /api/buku (judul: "AB", stok: -1, Bearer $token) | 400 Bad Request | Berhasil ditolak dengan pesan validasi konsisten |
| 2 | Query terparameterisasi | POST /api/buku (judul: "Test SQLi OR 1=1", penulis: "Budi ; DROP TABLE Buku;--") | 201 Created | Tersimpan sebagai teks literal tanpa eksekusi SQL |
| 3 | Helmet | GET / (curl.exe -i http://localhost:3000/) | 200 OK | Security header aktif (X-Content-Type-Options: nosniff, dll.) |
| 4 | CORS selektif | OPTIONS /api/buku dengan header Origin tidak diizinkan | 200 OK | Tanpa Access-Control-Allow-Origin untuk origin luar |
| 5 | Rate limiting | POST /api/buku dikirim beruntun 5x | 201 Created / 429 Too Many Requests | Request ke-1 s.d. ke-3 201, ke-4 dan ke-5 429 |
| 6 | Batas ukuran body | POST /api/buku dengan body JSON ~200 KB | 413 Payload Too Large | Ditolak karena melebihi batas ukuran body |
| 7 | Error handler aman | GET /api/rute-tidak-ada | 404 Not Found | Mengembalikan JSON `{"message":"Endpoint tidak ditemukan"}` |

### 1. Input Validation Konsisten

**Bukti:** `01-input-validation-400.png`

**Script PowerShell:**

```powershell
$badJson = '{"judul":"AB","penulis":"Budi","stok":-1}'
Set-Content -Path "tmp-uji-400.json" -Value $badJson -NoNewline

curl.exe -i -X POST http://localhost:3000/api/buku `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer $token" `
  --data-binary "@tmp-uji-400.json"

Remove-Item "tmp-uji-400.json" -ErrorAction SilentlyContinue
```

**Hasil Pengujian:**

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"message":"Judul wajib berupa teks minimal 3 karakter"}
```

### 2. Query Terparameterisasi

**Bukti:** `02-parameterized-query-aman.png`

**Script PowerShell:**

```powershell
$sqliJson = '{"judul":"Test SQLi OR 1=1","penulis":"Budi ; DROP TABLE Buku;--","stok":1}'
Set-Content -Path "tmp-sqli.json" -Value $sqliJson -NoNewline

curl.exe -i -X POST http://localhost:3000/api/buku `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer $token" `
  --data-binary "@tmp-sqli.json"

Remove-Item "tmp-sqli.json" -ErrorAction SilentlyContinue
```

**Hasil Pengujian:**

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":14,"judul":"Test SQLi OR 1=1","penulis":"Budi ; DROP TABLE Buku;--","penerbit":null,"tahun":null,"stok":1,"createdAt":"2026-12-14T02:32:24.886Z","updatedAt":"2026-12-14T02:32:24.886Z"}
```

### 3. Helmet

**Bukti:** `03-helmet-security-headers.png`

**Script PowerShell:**

```powershell
curl.exe -i http://localhost:3000/
```

**Hasil Pengujian:**

Respons menyertakan HTTP security headers seperti `X-Content-Type-Options: nosniff` beserta header keamanan lain dari Helmet.

### 4. CORS Selektif

**Bukti:** `04-cors-selektif-origin.png`

**Script PowerShell:**

```powershell
curl.exe -i -X OPTIONS http://localhost:3000/api/buku `
  -H "Origin: http://origin-tidak-diizinkan.example.com" `
  -H "Access-Control-Request-Method: GET"
```

**Hasil Pengujian:**

```http
HTTP/1.1 200 OK
Allow: GET, HEAD, POST
Content-Type: text/plain
X-Content-Type-Options: nosniff
```

Header `Access-Control-Allow-Origin` tidak diberikan untuk origin yang tidak masuk daftar izin.

### 5. Rate Limiting

**Bukti:** `05-rate-limiting-429.png`

**Script PowerShell:**

```powershell
$testJson = '{"judul":"Buku Rate Limit","penulis":"Budi","stok":1}'
Set-Content -Path "tmp-rl.json" -Value $testJson -NoNewline

1..5 | ForEach-Object {
  Write-Host "--- Request ke-$_ ---"
  curl.exe -s -i -X POST http://localhost:3000/api/buku `
    -H "Content-Type: application/json" `
    -H "Authorization: Bearer $token" `
    --data-binary "@tmp-rl.json" |
    Select-String -Pattern "HTTP/1\.1|RateLimit|429|\{.*\}"
}

Remove-Item "tmp-rl.json" -ErrorAction SilentlyContinue
```

**Hasil Pengujian:**

Request ke-1 s.d. ke-3 menghasilkan `201 Created` dengan `RateLimit-Policy: 3;w=15` dan nilai remaining turun (2 -> 1 -> 0), sedangkan request ke-4 dan ke-5 ditolak dengan `HTTP/1.1 429 Too Many Requests` (`{"success":false,"message":"Terlalu banyak permintaan tambah buku, coba lagi nanti"}`).

### 6. Batas Ukuran Body

**Bukti:** `06-body-size-limit-413.png`

**Script PowerShell:**

```powershell
$bigText = "A" * 200000
$bigJson = '{"judul":"' + $bigText + '","penulis":"Budi","stok":1}'
Set-Content -Path "tmp-big.json" -Value $bigJson -NoNewline

curl.exe -i -X POST http://localhost:3000/api/buku `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer $token" `
  --data-binary "@tmp-big.json"

Remove-Item "tmp-big.json" -ErrorAction SilentlyContinue
```

**Hasil Pengujian:**

```http
HTTP/1.1 413 Payload Too Large
```

Payload berukuran besar ditolak karena melewati batas ukuran body.

### 7. Error Handler Aman

**Bukti:** `07-error-handler-aman.png`

**Script PowerShell:**

```powershell
curl.exe -i http://localhost:3000/api/rute-tidak-ada
```

**Hasil Pengujian:**

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"message":"Endpoint tidak ditemukan"}
```

## Latihan Individu

### 1. Mengapa Helmet tidak dapat mencegah SQL Injection?

Helmet bekerja di lapisan HTTP dengan menambahkan security header pada respons untuk mengatur perilaku browser (seperti X-Content-Type-Options: nosniff atau Content-Security-Policy). Kerentanan SQL Injection terjadi di lapisan pemrosesan data dan database ketika input dari pengguna digabung secara langsung ke dalam string perintah SQL lalu dieksekusi oleh mesin database. Karena Helmet tidak memvalidasi isi payload ke database maupun memisahkan struktur query dari nilai parameter, serangan injeksi SQL tetap bisa terjadi jika akses data tidak menggunakan query terparameterisasi atau ORM.

### 2. Skenario yang tidak dapat diselesaikan oleh filter input dan mitigasi yang tepat

**Skenario:** Sebuah pengguna sah mengirimkan data judul buku berupa "Buku C++ & Pemrograman Lanjut" atau nama penulis "O'Connor" melalui POST /api/buku. Filter input berbasis pemblokiran karakter atau kata kunci (seperti memblokir tanda kutip ', karakter &, atau kata SELECT/DROP) tidak dapat menanganinya dengan tepat: jika tanda kutip diblokir atau dihapus secara kasar, nama yang sah seperti O'Connor akan rusak atau tertolak secara keliru (false positive), sedangkan penyerang tetap bisa menyusun payload SQL lain menggunakan variasi karakter atau encoding.

**Mitigasi yang tepat:** Gunakan query terparameterisasi (seperti Prisma ORM) agar nilai input dikirim sebagai parameter terikat dan selalu diperlakukan sebagai nilai data literal, bukan bagian dari perintah SQL. Kombinasikan dengan validasi skema yang sesuai konteks tipe data (misalnya tipe string dengan batas panjang dan karakter yang wajar) serta prinsip least privilege pada akun koneksi database.

## Kuis Formatif

Jawaban Kuis Formatif Pertemuan 11 disimpan dalam file terpisah dengan nama `Kuis-Formatif`.

## Bukti Pengujian

Screenshot hasil pengujian disimpan dengan nama file berikut:

```text
├── 01-input-validation-400.png
├── 02-parameterized-query-aman.png
├── 03-helmet-security-headers.png
├── 04-cors-selektif-origin.png
├── 05-rate-limiting-429.png
├── 06-body-size-limit-413.png
└── 07-error-handler-aman.png
```

## Penutup

Pada Pertemuan 11, API BookSpace telah diuji terhadap tujuh lapisan keamanan utama: validasi input konsisten, query terparameterisasi, header keamanan Helmet, pengaturan CORS selektif, rate limiting, pembatasan ukuran body, dan penanganan error yang tidak membocorkan detail internal. Pengujian ini membantu memastikan layanan backend berjalan lebih aman dan konsisten.