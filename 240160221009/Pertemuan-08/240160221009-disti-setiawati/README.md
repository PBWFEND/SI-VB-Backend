# E-Warung Gayemaee — CRUD REST API

## Deskripsi
E-Warung Gayemaee merupakan aplikasi REST API untuk mengelola data produk. Aplikasi ini dibangun menggunakan Node.js, Express 5, Prisma ORM, dan database SQLite.

Proyek menerapkan pemisahan tanggung jawab ke dalam tiga lapisan, yaitu Routes, Controller, dan Service.

## Teknologi
- Node.js
- Express 5
- TypeScript
- Prisma ORM
- SQLite

## Struktur Folder

```text
240160221009-disti-setiawati/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── src/
│   ├── routes/
│   │   └── produk.routes.ts
│   ├── controller/
│   │   └── produk.controller.ts
│   └── service/
│       └── produk.service.ts
├── .env.example
├── app.ts
├── client.ts
├── prisma.config.ts
├── server.ts
├── package.json
└── README.md
```

## Arsitektur Aplikasi

1. **Routes**: Mengatur endpoint dan menghubungkan permintaan HTTP dengan fungsi controller.
2. **Controller**: Menangani request dan response, melakukan validasi input, serta menentukan status code.
3. **Service**: Menangani proses pengolahan data dan komunikasi dengan database menggunakan Prisma.
4. **App**: Mengatur middleware, route utama, middleware 404, dan global error handler.
5. **Server**: Menjalankan aplikasi dan mengatur penghentian server serta koneksi database.

## Cara Menjalankan Aplikasi

### 1. Instalasi dependency

```bash
npm install
```

### 2. Konfigurasi environment

Salin file `.env.example` menjadi `.env`, kemudian pastikan isinya:

```env
DATABASE_URL="file:./prisma/dev.db"
PORT=3008
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Menjalankan migrasi database

```bash
npx prisma migrate dev
```

### 5. Menjalankan server

```bash
npm run dev
```

Server berjalan pada:

`http://localhost:3008`

## Daftar Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/` | Memeriksa status API |
| GET | `/produk` | Mengambil seluruh produk |
| GET | `/produk/:id` | Mengambil detail produk |
| POST | `/produk` | Menambahkan produk |
| PATCH | `/produk/:id` | Memperbarui produk |
| DELETE | `/produk/:id` | Menghapus produk |

## Contoh Pengujian Menggunakan cURL

### 1. Memeriksa status API

```bash
curl.exe http://localhost:3008/
```

### 2. Mengambil seluruh produk

```bash
curl.exe http://localhost:3008/produk
```

### 3. Mengambil produk berdasarkan ID

```bash
curl.exe http://localhost:3008/produk/1
```

### 4. Menambahkan produk

```bash
curl.exe -X POST http://localhost:3008/produk -H "Content-Type: application/json" -d "{\"nama\":\"Beras Premium\",\"harga\":75000,\"kategori\":\"Sembako\",\"tersedia\":true}"
```

### 5. Memperbarui produk

```bash
curl.exe -X PATCH http://localhost:3008/produk/1 -H "Content-Type: application/json" -d "{\"harga\":80000}"
```

### 6. Menghapus produk

```bash
curl.exe -X DELETE http://localhost:3008/produk/1
```

Catatan: Ganti ID `1` dengan ID produk yang tersedia di database.

## Validasi dan Status Code

Aplikasi menerapkan validasi terhadap data produk:
- `nama` harus berupa teks dan tidak boleh kosong.
- `harga` harus berupa bilangan bulat dengan nilai minimal 0.
- `kategori` harus berupa teks dan tidak boleh kosong.
- `tersedia` harus berupa boolean jika dikirimkan.

Status code yang digunakan:

| Status Code | Keterangan |
|---|---|
| 200 | Request berhasil |
| 201 | Data produk berhasil dibuat |
| 204 | Data berhasil dihapus tanpa response body |
| 400 | Input atau ID tidak valid |
| 404 | Produk atau endpoint tidak ditemukan |
| 500 | Terjadi kesalahan pada server |

## Database

Database yang digunakan adalah SQLite dengan model `Produk` yang memiliki atribut:
- `id`: Integer, primary key, auto increment.
- `nama`: String.
- `harga`: Integer.
- `kategori`: String.
- `tersedia`: Boolean, nilai default `true`.

---

**Mata Kuliah:** Pemrograman Berbasis Web Backend  
**NIM:** 240160221009  
**Nama:** Disti Setiawati