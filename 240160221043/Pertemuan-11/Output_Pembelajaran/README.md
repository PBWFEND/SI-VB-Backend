## Implementasi Keamanan API

**Nama:** Salwa Ananda Rachmat  
**NIM:** 240160221043  
**Program Studi:** Sistem Informasi  
**Mata Kuliah:** Pemrograman Backend Web

---

Pada mini project WarungKu API, diterapkan beberapa lapisan keamanan untuk melindungi API dari input tidak valid, penyalahgunaan request, dan akses yang tidak sesuai.

### 1. Validasi Input

Validasi diterapkan pada endpoint CRUD menu, khususnya saat menambahkan dan mengubah data menu.

Ketentuan validasi:
- Nama menu harus berupa string dan minimal 3 karakter.
- Harga harus berupa angka positif dan bilangan bulat.
- Kategori harus berupa string dan tidak boleh kosong.
- Status tersedia harus berupa boolean.
- ID menu harus berupa bilangan bulat positif.

**Hasil pengujian:**

Mengirim data dengan nama menu `"AB"` menghasilkan:
- HTTP Status: `400 Bad Request`
- Pesan: `Data menu tidak valid. Nama menu minimal 3 karakter.`

Hal ini menunjukkan bahwa API berhasil menolak input yang tidak memenuhi ketentuan.

### 2. Pencegahan SQL Injection

Operasi database menggunakan Prisma ORM melalui fungsi seperti `findMany()`, `findUnique()`, `create()`, `update()`, dan `delete()`.

Prisma menggunakan parameterized queries pada operasi database sehingga input pengguna tidak langsung digabungkan menjadi perintah SQL. Dengan demikian, risiko SQL Injection dapat dikurangi.

Selain itu, validasi input diterapkan sebelum data diproses oleh database.

### 3. Security Headers dengan Helmet

Helmet digunakan untuk menambahkan HTTP security headers pada setiap response API.

Beberapa header yang berhasil diuji:
- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: no-referrer`
- `Strict-Transport-Security`

Header `X-Powered-By` juga tidak ditampilkan sehingga informasi teknologi server tidak diekspos melalui header tersebut.

**Hasil pengujian:** Security headers berhasil diterapkan pada response API.

### 4. Konfigurasi CORS Selektif

CORS dikonfigurasi agar hanya origin berikut yang diizinkan:

`http://localhost:3000`

Pengujian dilakukan menggunakan dua origin:

| Origin | Hasil |
|---|---|
| `http://localhost:3000` | Diizinkan, terdapat `Access-Control-Allow-Origin` |
| `https://evil.test` | Tidak mendapatkan `Access-Control-Allow-Origin` |

**Kesimpulan:** Konfigurasi CORS berhasil membatasi origin yang diizinkan untuk mengakses response API melalui browser. CORS bukan mekanisme autentikasi atau pemblokiran seluruh request dari luar browser.

### 5. Rate Limiting

Rate limiting diterapkan pada endpoint `POST /menu` menggunakan library `express-rate-limit`.

Konfigurasi:
- Window: 60 detik.
- Batas request: 3 request.
- Request keempat dalam periode tersebut ditolak.

**Hasil pengujian:**

| Request | HTTP Status |
|---|---|
| Request 1 | 201 Created |
| Request 2 | 201 Created |
| Request 3 | 201 Created |
| Request 4 | 429 Too Many Requests |

Pesan response:

`Terlalu banyak permintaan. Coba lagi dalam 1 menit.`

Dengan demikian, rate limiting berhasil membatasi jumlah request yang masuk.

### 6. Pembatasan Ukuran Request Body

Express JSON parser dikonfigurasi dengan batas ukuran request maksimal 10 KB.

```ts
app.use(express.json({ limit: "10kb" }));
```

**Hasil pengujian:**

Request dengan ukuran body melebihi batas menghasilkan:
- HTTP Status: `413 Payload Too Large`
- Pesan: `Ukuran request terlalu besar`

Hal ini membantu mencegah request dengan ukuran payload yang terlalu besar.

### 7. Error Handling

Middleware error handler digunakan untuk menangani kesalahan tanpa menampilkan detail internal server kepada client.

Penanganan error:
- HTTP 400: Format JSON tidak valid.
- HTTP 413: Ukuran request terlalu besar.
- HTTP 500: Kesalahan pada server dengan pesan umum.

Contoh response ketika terjadi kesalahan server:

```json
{
  "success": false,
  "message": "Terjadi kesalahan pada server"
}
```

Detail error dicatat melalui console server, sedangkan client hanya menerima pesan umum.

### 8. Kesimpulan

Implementasi keamanan pada WarungKu API telah mencakup validasi input, penggunaan Prisma ORM untuk membantu mencegah SQL Injection, security headers dengan Helmet, konfigurasi CORS selektif, rate limiting, pembatasan ukuran request body, dan error handling.

Pengujian menunjukkan bahwa setiap lapisan keamanan berjalan sesuai konfigurasi yang diterapkan.