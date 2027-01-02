# Pertemuan 11 – Keamanan Backend dan API

**Nama:** Salwa Ananda Rachmat  
**NIM:** 240160221043  
**Mata Kuliah:** Pemrograman Backend  
**Project:** e-Warungku  
**Teknologi:** Node.js, Express.js, TypeScript, Prisma ORM, SQLite

---

## 1. Deskripsi

Pada Pertemuan 11 ini dilakukan penerapan dan pengujian beberapa aspek keamanan backend dan API pada project e-Warungku.

Materi yang dipelajari meliputi:

- Rate Limiting
- Input Validation
- CORS (Cross-Origin Resource Sharing)
- HTTP Security Headers
- Pencegahan SQL Injection
- Error Handling

## 2. Latihan Individu

### 2.1 Penerapan Rate Limiting

**Tujuan:**

Membatasi jumlah request yang dapat dikirimkan pengguna dalam periode waktu tertentu untuk mengurangi risiko penyalahgunaan endpoint API.

**Instalasi:**

```bash
npm install express-rate-limit
```

**File:** `src/middleware/rate-limit.middleware.ts`

```typescript
import rateLimit from "express-rate-limit";

export const menuCreateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 3,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan. Coba lagi dalam 1 menit.",
  },
});
```

**Penerapan pada route:**

File: `src/routes/menu.routes.ts`

```typescript
router.post("/", menuCreateLimiter, menuController.createMenu);
```

Konfigurasi tersebut membatasi endpoint `POST /menu` maksimal 3 request dalam waktu 60 detik.

**Hasil Pengujian:**

| Request | Hasil |
|---|---|
| Request ke-5 | Berhasil |
| Request ke-6 | Berhasil |
| Request ke-7 | Berhasil |
| Request ke-8 | Ditolak (429) |

Pesan ketika batas request terlampaui:

```json
{
  "success": false,
  "message": "Terlalu banyak permintaan. Coba lagi dalam 1 menit."
}
```

**Kesimpulan:**

Rate Limiting berhasil diterapkan. Request keempat dalam jendela pengujian ditolak dengan status HTTP 429 Too Many Requests karena telah melewati batas maksimal request.

### 2.2 Validasi Panjang Minimal Nama Menu

**Tujuan:**

Memastikan nama menu yang dikirimkan pengguna memiliki panjang minimal 3 karakter.

Validasi diterapkan pada proses penambahan (`POST /menu`) dan perubahan (`PATCH /menu/:id`) data menu.

**Implementasi pada controller:**

```typescript
typeof nama !== "string" ||
nama.trim().length < 3
```

Jika nama menu kurang dari 3 karakter, server akan mengembalikan status HTTP 400 Bad Request.

**Hasil Pengujian:**

| Input Nama | Hasil | Keterangan |
|---|---|---|
| AB | Ditolak (400) | Nama kurang dari 3 karakter |
| Bakso | Berhasil (201) | Nama memenuhi validasi |

Pesan ketika validasi gagal:

```json
{
  "message": "Data menu tidak valid. Nama menu minimal 3 karakter."
}
```

**Kesimpulan:**

Validasi panjang minimal nama menu berhasil diterapkan. Sistem menolak nama yang kurang dari 3 karakter dan menerima nama yang memenuhi ketentuan.

### 2.3 Pengujian CORS dengan Origin Tidak Terdaftar

**Tujuan:**

Menguji apakah server hanya memberikan izin CORS kepada Origin yang telah didaftarkan.

**Instalasi:**

```bash
npm install cors
npm install -D @types/cors
```

**Konfigurasi pada `app.ts`:**

```typescript
import cors from "cors";

app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
  }),
);
```

Konfigurasi tersebut hanya mengizinkan Origin `http://localhost:3000` untuk akses CORS.

**Pengujian:**

Origin yang digunakan untuk pengujian:

```text
https://evil.test
```

Hasil pengujian:

| Komponen | Hasil |
|---|---|
| HTTP Status | 200 OK |
| Origin | https://evil.test |
| Access-Control-Allow-Origin | Tidak dikirim |
| Vary | Origin |

**Kesimpulan:**

Pengujian menunjukkan bahwa server tetap memberikan respons HTTP 200, tetapi tidak mengirimkan header `Access-Control-Allow-Origin` untuk Origin yang tidak terdaftar.

Hal ini menunjukkan bahwa Origin asing tidak mendapatkan izin CORS untuk membaca respons melalui browser.

CORS bukan mekanisme yang memblokir seluruh request dari Origin asing, melainkan mekanisme yang mengatur izin akses respons oleh browser.

### 2.4 Mengapa Helmet Tidak Dapat Mencegah SQL Injection?

Helmet merupakan middleware Express.js yang digunakan untuk meningkatkan keamanan aplikasi dengan mengatur HTTP security headers pada respons server.

Namun, Helmet tidak dapat mencegah SQL Injection karena SQL Injection merupakan serangan yang terjadi ketika input pengguna dimasukkan ke dalam query SQL secara tidak aman sehingga dapat mengubah struktur perintah database.

Helmet bekerja pada lapisan HTTP security headers, sedangkan pencegahan SQL Injection harus dilakukan pada pengolahan query database.

**Cara mencegah SQL Injection:**

1. Menggunakan parameterized query atau prepared statement.
2. Menggunakan ORM seperti Prisma.
3. Melakukan validasi terhadap input pengguna.
4. Menghindari penggabungan input pengguna secara langsung ke dalam query SQL.

**Kesimpulan:**

Helmet dan pencegahan SQL Injection memiliki fungsi yang berbeda. Helmet membantu melindungi aplikasi melalui HTTP security headers, sedangkan SQL Injection dicegah melalui pengelolaan query database yang aman, validasi input, dan penggunaan parameterized query.

### 2.5 Skenario yang Tidak Dapat Diselesaikan dengan Input Filtering

**Skenario: Broken Access Control**

Seorang pengguna berhasil login ke aplikasi e-Warungku, tetapi mencoba menghapus menu atau mengubah data yang seharusnya hanya boleh dikelola oleh administrator.

Input filtering tidak cukup untuk mencegah tindakan tersebut karena input filtering hanya memeriksa format dan validitas data yang dikirimkan pengguna.

Input filtering tidak dapat menentukan apakah pengguna memiliki hak akses untuk melakukan tindakan tertentu.

**Mitigasi:**

1. Menerapkan autentikasi untuk memastikan identitas pengguna.
2. Menerapkan otorisasi berdasarkan role, seperti admin dan pengguna.
3. Memeriksa hak akses pada setiap endpoint yang membutuhkan perlindungan.
4. Memastikan pengguna hanya dapat mengakses sumber daya sesuai kewenangannya.
5. Menerapkan prinsip Least Privilege, yaitu memberikan hak akses sesuai kebutuhan pengguna.

**Kesimpulan:**

Input filtering saja tidak cukup untuk menjamin keamanan aplikasi. Sistem juga membutuhkan autentikasi dan otorisasi agar setiap pengguna hanya dapat melakukan tindakan sesuai hak aksesnya.

---

## 3. Kesimpulan Pertemuan 11

Berdasarkan latihan yang telah dilakukan, beberapa mekanisme keamanan backend berhasil diterapkan dan diuji pada project e-Warungku.

Hasil pembelajaran:

1. Rate Limiting berhasil membatasi request pada endpoint `POST /menu`.
2. Input Validation berhasil memastikan nama menu memiliki minimal 3 karakter.
3. CORS berhasil membatasi izin Origin yang dapat membaca respons melalui browser.
4. Memahami bahwa Helmet tidak dapat mencegah SQL Injection secara langsung.
5. Memahami bahwa input filtering harus dilengkapi dengan autentikasi dan otorisasi untuk mengatasi masalah kontrol akses.

Dengan penerapan mekanisme tersebut, keamanan API e-Warungku dapat ditingkatkan dan risiko penyalahgunaan endpoint dapat dikurangi.