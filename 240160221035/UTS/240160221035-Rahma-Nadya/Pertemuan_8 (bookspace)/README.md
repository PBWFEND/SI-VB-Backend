# BookSpace – API Manajemen Buku & JWT Authorization
240160221035
BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Project ini dibuat sebagai Mini Project UTS mata kuliah Praktikum Backend dan dikembangkan pada Pertemuan 8 dengan penambahan autentikasi JWT serta otorisasi berbasis role.

## Deskripsi Project

BookSpace adalah aplikasi backend berbasis REST API untuk mengelola data buku. Project ini dibuat sebagai Mini Project UTS mata kuliah Praktikum Backend.
main

Aplikasi ini menyediakan fitur CRUD (Create, Read, Update, Delete) untuk menambahkan, melihat, memperbarui, dan menghapus data buku, serta fitur autentikasi pengguna berbasis JWT dan pembatasan akses endpoint sesuai role.

## Teknologi yang Digunakan

240160221035
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JSON Web Token (jsonwebtoken)
- bcryptjs

* Node.js
* Express.js
* TypeScript
* Prisma ORM
* SQLite
 main

## Struktur Project

```text
Pertemuan_8 (bookspace)/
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

### 1. Clone Repository atau Buka Folder Project

Buka terminal pada folder project BookSpace.

### 2. Install Dependencies

```bash
npm install
```

### 3. Siapkan File Environment

Buat file `.env` pada folder utama project dengan konfigurasi berikut:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="secret_jwt_yang_aman"
JWT_EXPIRES_IN="15m"
```

### 4. Jalankan Migrasi Database

```bash
npx prisma migrate dev
```

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Jalankan Server

```bash
npx tsx src/index.ts
```

Server berjalan di:

```text
http://localhost:3000
```

## Daftar Endpoint API

240160221035
| Method | Endpoint | Akses / Role | Fungsi |
|---|---|---|---|
| POST | /api/auth/register | Publik | Mendaftarkan akun pengguna baru |
| POST | /api/auth/login | Publik | Login dan menerbitkan access token JWT |
| GET | /api/buku | Mahasiswa, Dosen, Staf | Menampilkan semua buku |
| GET | /api/buku/:id | Mahasiswa, Dosen, Staf | Menampilkan buku berdasarkan ID |
| POST | /api/buku | Staf | Menambahkan buku |
| PUT | /api/buku/:id | Staf | Memperbarui data buku |
| DELETE | /api/buku/:id | Staf | Menghapus buku |

**Catatan:** Endpoint buku memerlukan token JWT. Operasi POST, PUT, dan DELETE hanya dapat dilakukan oleh pengguna dengan role staf.
| Method | Endpoint        | Fungsi                          |
| ------ | --------------- | ------------------------------- |
| GET    | `/api/buku`     | Menampilkan semua buku          |
| GET    | `/api/buku/:id` | Menampilkan buku berdasarkan ID |
| POST   | `/api/buku`     | Menambahkan buku                |
| PUT    | `/api/buku/:id` | Memperbarui data buku           |
| DELETE | `/api/buku/:id` | Menghapus buku                  |

## Contoh Pengujian Menggunakan curl.exe

Pengujian API dapat dilakukan melalui terminal PowerShell menggunakan perintah berikut.

**1. GET semua buku**

```powershell
curl.exe -i http://localhost:3000/api/buku
```

**2. POST tambah buku**

```powershell
$json = '{"judul":"Laskar Pelangi","penulis":"Andrea Hirata","penerbit":"Bentang Pustaka","tahun":2005,"stok":10}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**3. GET buku berdasarkan ID**

```powershell
curl.exe -i http://localhost:3000/api/buku/1
```

**4. PUT update buku**

```powershell
$json = '{"judul":"Laskar Pelangi Revisi","stok":15}'
$json | curl.exe -i -X PUT "http://localhost:3000/api/buku/1" -H "Content-Type: application/json" --data-binary "@-"
```

**5. DELETE buku**

```powershell
curl.exe -i -X DELETE http://localhost:3000/api/buku/1
```

**6. POST data kosong (pengujian validasi)**

```powershell
$json = '{}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**7. POST tahun negatif**

```powershell
$json = '{"judul":"Buku Tes","penulis":"Rahma","tahun":-2025,"stok":10}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**8. POST tahun berupa teks**

```powershell
$json = '{"judul":"Buku Tes","penulis":"Rahma","tahun":"abc","stok":10}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**9. POST stok negatif**

```powershell
$json = '{"judul":"Buku Tes","penulis":"Rahma","tahun":2025,"stok":-5}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**10. POST stok berupa teks**

```powershell
$json = '{"judul":"Buku Tes","penulis":"Rahma","tahun":2025,"stok":"banyak"}'
$json | curl.exe -i -X POST "http://localhost:3000/api/buku" -H "Content-Type: application/json" --data-binary "@-"
```

**11. GET ID tidak valid**

```powershell
curl.exe -i http://localhost:3000/api/buku/abc
```

**12. GET buku yang tidak ditemukan**

```powershell
curl.exe -i http://localhost:3000/api/buku/999
```

**13. GET endpoint tidak tersedia (pengujian 404)**

```powershell
curl.exe -i http://localhost:3000/api/mahasiswa
```

**Catatan:** Pastikan server sudah berjalan sebelum menjalankan perintah pengujian. ID `1` digunakan sebagai contoh dan harus tersedia di database. Sesuaikan ID dengan data yang tersedia.
main

## Contoh Request

### 1. Login

**Endpoint:**

```http
POST http://localhost:3000/api/auth/login
```

**Request Body:**

```json
{
  "email": "staf.test@bookspace.id",
  "password": "password123"
}
```

### 2. Menambahkan Buku

**Endpoint:**

```http
POST http://localhost:3000/api/buku
```

**Header:**

```http
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "judul": "Laskar Pelangi",
  "penulis": "Andrea Hirata",
  "penerbit": "Bentang Pustaka",
  "tahun": 2005,
  "stok": 10
}
```

## Latihan JWT & Authorization

Pada bagian latihan, penerapan autentikasi dan otorisasi dilakukan untuk memahami alur dasar keamanan API, meliputi:

1. Hashing password pengguna menggunakan bcryptjs saat registrasi dan verifikasi password saat login.
2. Penerbitan access token JWT saat login menggunakan secret dari environment.
3. Verifikasi token melalui middleware autentikasi.
4. Pembatasan akses endpoint menggunakan pengecekan role pengguna.
5. Memastikan respons API tidak membocorkan data sensitif seperti passwordHash.

## Tugas JWT & Authorization

Pada bagian tugas JWT dan Authorization, fitur keamanan pada mini project diterapkan dengan ketentuan berikut:

### 1. Login & Access Token

Endpoint POST /api/auth/login memverifikasi kredensial pengguna, kemudian menerbitkan token JWT yang ditandatangani menggunakan secret dari file .env (JWT_SECRET) dengan masa berlaku singkat selama 15 menit.

### 2. Middleware Authentication

Middleware authenticateToken memeriksa header Authorization: Bearer <token>, memverifikasi token, dan melampirkan data pengguna ke req.user.

Jika token tidak tersedia, tidak valid, atau kedaluwarsa, API mengembalikan status 401 Unauthorized.

### 3. Pembatasan Endpoint Berdasarkan Role

Middleware authorizeRole memvalidasi role pengguna pada endpoint /api/buku.

Operasi POST, PUT, dan DELETE hanya dapat diakses oleh pengguna dengan role staf. Pengguna yang tidak memiliki izin akan menerima respons 403 Forbidden.

### 4. Keamanan Respons

Data sensitif seperti passwordHash tidak dikembalikan pada respons registrasi maupun login.

## Script & Hasil Pengujian API

Pengujian dilakukan menggunakan curl.exe melalui terminal PowerShell.

240160221035
| No. | Pengujian | Status Code | Hasil |
|---|---|---|---|
| 1 | Login valid dan penerbitan token (15m) tanpa passwordHash | 200 OK | Berhasil |
| 2 | GET /api/buku tanpa token | 401 Unauthorized | Berhasil ditolak |
| 3 | GET /api/buku dengan token tidak valid | 401 Unauthorized | Berhasil ditolak |
| 4 | POST /api/buku dengan token role mahasiswa | 403 Forbidden | Berhasil ditolak |
| 5 | POST /api/buku dengan token role staf | 201 Created | Berhasil |

### 1. Login & Cek Token + Response Aman

**Bukti:** `01-Tugas-Login-Token-Aman.png`

**Script PowerShell:**

```powershell
'{"email":"staf.test@bookspace.id","password":"password123"}' | Set-Content -NoNewline -Encoding utf8 t-login.json; curl.exe -i -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "@t-login.json"
```

**Hasil Pengujian:**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"message":"Login berhasil","user":{"id":3,"nama":"User Staf","email":"staf.test@bookspace.id","role":"staf"},"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}
```

Hasil menunjukkan login berhasil dan access token berhasil diterbitkan. Respons tidak menampilkan passwordHash.

### 2. Akses Tanpa Token

**Bukti:** `02-Tugas-Akses-Tanpa-Token-401.png`

**Script PowerShell:**

```powershell
curl.exe -i -X GET http://localhost:3000/api/buku
```

**Hasil Pengujian:**

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"message":"Token tidak ditemukan"}
```

Hasil menunjukkan API menolak permintaan karena pengguna belum menyertakan token JWT.

### 3. Token Tidak Valid

**Bukti:** `03-Tugas-Token-Tidak-Valid-401.png`

**Script PowerShell:**

```powershell
curl.exe -i -X GET http://localhost:3000/api/buku -H "Authorization: Bearer token.palsu.tidakvalid"
```

**Hasil Pengujian:**

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"message":"Token tidak valid atau kedaluwarsa"}
```

Hasil menunjukkan API menolak token yang tidak valid atau sudah kedaluwarsa.

### 4. Role Ditolak

**Bukti:** `04-Tugas-Role-Ditolak-403.png`

**Script PowerShell:**

```powershell
'{"nama":"User Mhs","email":"mhs.test@bookspace.id","password":"password123"}' | Set-Content -NoNewline -Encoding utf8 t-reg-mhs.json; curl.exe -s -o NUL -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "@t-reg-mhs.json"; '{"email":"mhs.test@bookspace.id","password":"password123"}' | Set-Content -NoNewline -Encoding utf8 t-login-mhs.json; $mhsToken = (curl.exe -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "@t-login-mhs.json" | ConvertFrom-Json).token; '{"judul":"Buku Uji Role","penulis":"Rahma","tahun":2025}' | Set-Content -NoNewline -Encoding utf8 t-buku.json; curl.exe -i -X POST http://localhost:3000/api/buku -H "Authorization: Bearer $mhsToken" -H "Content-Type: application/json" -d "@t-buku.json"
```

**Hasil Pengujian:**

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"message":"Akses ditolak"}
```

Hasil menunjukkan pengguna dengan role mahasiswa tidak memiliki izin untuk menambahkan buku.

### 5. Role Staf Diizinkan

**Bukti:** `05-Tugas-Role-Staf-Diizinkan.png`

**Script PowerShell:**

```powershell
$stafToken = (curl.exe -s -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "@t-login.json" | ConvertFrom-Json).token; curl.exe -i -X POST http://localhost:3000/api/buku -H "Authorization: Bearer $stafToken" -H "Content-Type: application/json" -d "@t-buku.json"
```

**Hasil Pengujian:**

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":10,"judul":"Buku Uji Role","penulis":"Rahma","penerbit":null,"tahun":2025,"stok":0,"createdAt":"2026-12-07T11:15:21.752Z","updatedAt":"2026-12-07T11:15:21.752Z"}
```

Hasil menunjukkan pengguna dengan role staf berhasil menambahkan buku karena memiliki hak akses yang sesuai.

## Pengujian Persistensi
=======
| No. | Pengujian                   | Status Code     | Hasil            |
| --- | --------------------------- | --------------- | ---------------- |
| 1   | GET semua buku              | 200 OK          | Berhasil         |
| 2   | POST tambah buku            | 201 Created     | Berhasil         |
| 3   | GET buku berdasarkan ID     | 200 OK          | Berhasil         |
| 4   | PUT update buku             | 200 OK          | Berhasil         |
| 5   | DELETE buku                 | 200 OK          | Berhasil         |
| 6   | POST data kosong            | 400 Bad Request | Berhasil ditolak |
| 7   | POST tahun negatif          | 400 Bad Request | Berhasil ditolak |
| 8   | POST tahun berupa teks      | 400 Bad Request | Berhasil ditolak |
| 9   | POST stok negatif           | 400 Bad Request | Berhasil ditolak |
| 10  | POST stok berupa teks       | 400 Bad Request | Berhasil ditolak |
| 11  | GET ID tidak valid          | 400 Bad Request | Berhasil ditolak |
| 12  | GET data tidak ditemukan    | 404 Not Found   | Berhasil ditolak |
| 13  | GET endpoint tidak tersedia | 404 Not Found   | Berhasil ditolak |

## Pengujian Persistensi

Pengujian dilakukan dengan menambahkan data buku ke database, mematikan server, kemudian menjalankan server kembali. Setelah server aktif, data buku diperiksa menggunakan endpoint GET berdasarkan ID.
main

Pengujian dilakukan dengan menambahkan data buku ke database melalui endpoint yang terotorisasi, mematikan server, kemudian menjalankan server kembali.

Setelah server aktif, data buku diperiksa menggunakan endpoint GET berdasarkan ID dengan token valid.

Hasil pengujian menunjukkan bahwa data tetap tersimpan setelah server di-restart. Hal ini membuktikan bahwa data buku tersimpan secara persisten di database SQLite.

## Validasi Input
240160221035


API melakukan validasi pada field `judul` dan `penulis`. Jika kedua field tersebut kosong, API mengembalikan status `400 Bad Request` dengan pesan:
main

API melakukan validasi pada input registrasi, login, dan data buku.

Jika input tidak sesuai atau field wajib kosong, API mengembalikan status error yang sesuai, seperti:

- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 409 Conflict

Setiap respons dilengkapi pesan yang jelas tanpa membocorkan data sensitif.

Selain itu, API juga melakukan validasi pada field `tahun` dan `stok`.

* Tahun harus berupa bilangan bulat yang valid, tidak kurang dari 1, dan tidak melebihi tahun saat ini.
* Stok harus berupa bilangan bulat dan tidak boleh negatif.

## Handler 404

API menyediakan handler 404 untuk menangani endpoint yang tidak ditemukan.

Jika pengguna mengakses endpoint yang tidak tersedia, API mengembalikan status `404 Not Found` dengan pesan:

```json
{
  "message": "Endpoint tidak ditemukan"
}
```

## Bukti Pengujian

240160221035
Screenshot hasil pengujian disimpan dalam folder `bukti-testing/` dengan daftar file berikut:

```text
bukti-testing/
├── 01-Tugas-Login-Token-Aman.png
├── 02-Tugas-Akses-Tanpa-Token-401.png
├── 03-Tugas-Token-Tidak-Valid-401.png
├── 04-Tugas-Role-Ditolak-403.png
└── 05-Tugas-Role-Staf-Diizinkan.png
```

## Penutup

BookSpace telah menyediakan fitur CRUD untuk pengelolaan data buku serta penerapan JWT authentication dan role-based authorization menggunakan Express, TypeScript, Prisma ORM, dan SQLite.

Pengujian dilakukan untuk memastikan penerbitan token dengan masa berlaku singkat berjalan dengan baik, middleware autentikasi menolak akses tanpa token atau token tidak valid, pembatasan role berfungsi sesuai hak akses, data tetap tersimpan setelah server di-restart, dan respons API tidak membocorkan data sensitif.

Dengan adanya penerapan JWT dan pembatasan akses berdasarkan role, API BookSpace memiliki mekanisme keamanan yang lebih baik dalam mengelola data buku.

Screenshot hasil pengujian disimpan dalam folder `bukti-testing/`.

## Penutup

BookSpace telah menyediakan fitur CRUD untuk pengelolaan data buku menggunakan Express, TypeScript, Prisma ORM, dan SQLite. Pengujian dilakukan untuk memastikan endpoint berjalan dengan baik, validasi input berfungsi, dan data tetap tersimpan setelah server di-restart.
main
