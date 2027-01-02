# PERTEMUAN 14 – DOKUMENTASI API DAN INTEGRASI CLIENT

**Identitas Mahasiswa**

- Nama: Salwa Ananda Rachmat
- NIM: 240160221043
- Program Studi: Sistem Informasi
- Kelas: SI-VB

---

## Latihan Individu

Project ini menggunakan studi kasus **e-Warungku**, yaitu API pengelolaan menu makanan dan minuman menggunakan Express, TypeScript, Prisma, dan SQLite.

### 1. Menambahkan Field Opsional `penerbit`

Menambahkan properti `penerbit` bertipe `string` pada skema `Menu` dan `MenuBaru` di `src/docs/skema.ts`.

Field `penerbit` tidak dimasukkan ke dalam array `required`, sehingga bersifat opsional.

Contoh:

```json
{
  "nama": "Seblak Original",
  "harga": 14000,
  "kategori": "Makanan",
  "penerbit": "Warung Awaa"
}
```

### 2. Menambahkan Status 429

Menambahkan status HTTP `429` pada dokumentasi endpoint `POST /menu`.

Status ini menjelaskan kondisi ketika client mengirimkan terlalu banyak request dalam periode tertentu (*Too Many Requests*).

Penambahan ini hanya sebagai dokumentasi contoh.

### 3. Mengubah Contoh ResponsError

Mengubah nilai contoh properti `code` dari `INTERNAL_SERVER_ERROR` menjadi `INTERNAL`.

Pengujian dilakukan menggunakan perintah:

```bash
npm test
```

Hasil pengujian:
- Total test: 12
- Passed: 12
- Failed: 0

**Pengamatan:** Unit test tetap lulus karena perubahan hanya dilakukan pada contoh dokumentasi OpenAPI, bukan pada kode respons error backend. Skema bertipe `string` tetap menerima nilai `INTERNAL`.

### 4. Mengubah maxLength Menjadi 50

Mengubah nilai `maxLength` pada properti `nama` di skema `Menu` dan `MenuBaru` dari 100 menjadi 50.

Setelah perubahan, unit test kembali dijalankan menggunakan:

```bash
npm test
```

Hasil:
- Total test: 12
- Passed: 12
- Failed: 0

**Mengapa berbahaya?**

Dokumentasi API menyatakan panjang nama maksimal 50 karakter, sedangkan validasi backend masih mengizinkan hingga 100 karakter.

Ketidaksesuaian ini dapat membingungkan pengembang client karena dokumentasi tidak mencerminkan perilaku API yang sebenarnya. Oleh karena itu, dokumentasi dan validasi backend harus selalu sinkron.

### 5. Menjalankan npm run client

Percobaan menjalankan:

```bash
npm run client
```

Hasil:

```text
npm error Missing script: "client"
```

Setelah diperiksa menggunakan `npm run`, diketahui bahwa script yang tersedia hanya:
- `test`
- `dev`
- `start`

Dengan demikian, perbandingan keluaran dari dua kali eksekusi `npm run client` belum dapat dilakukan karena script tersebut belum tersedia pada `package.json`.

### 6. Menambahkan Dokumentasi Endpoint DELETE

Menambahkan dokumentasi endpoint `DELETE /menu/{id}` pada `src/docs/openapi.ts`.

Status respons yang didokumentasikan:

| Status | Keterangan |
|---|---|
| 204 | Menu berhasil dihapus |
| 400 | ID tidak valid |
| 404 | Menu tidak ditemukan |
| 500 | Kesalahan server |

Penambahan dilakukan pada dokumentasi OpenAPI tanpa perlu mengimplementasikan endpoint baru.

## Pengujian Dokumentasi API

Dokumentasi API disediakan melalui dua endpoint:

- `GET /openapi.json` – Menampilkan spesifikasi OpenAPI dalam format JSON.
- `GET /docs` – Menampilkan dokumentasi interaktif menggunakan Swagger UI.

Server lokal berjalan pada port `3012`.

Alamat dokumentasi:
- http://localhost:3012/docs
- http://localhost:3012/openapi.json

Integrasi Swagger UI sempat mengalami kendala Content Security Policy (CSP) dari Helmet. Masalah diselesaikan dengan menyesuaikan konfigurasi CSP agar resource Swagger UI dari CDN dapat dimuat.

## Validasi Akhir

Perintah untuk memeriksa TypeScript:

```bash
npx tsc --noEmit
```

Hasil: Tidak ditemukan error TypeScript.

Pengujian unit:

```bash
npm test
```

Hasil: 12 test berhasil dan 0 test gagal.

## Kesimpulan

Latihan Individu Pertemuan 14 telah dikerjakan dengan menambahkan dan menyesuaikan skema OpenAPI, mendokumentasikan status respons HTTP, menguji konsistensi dokumentasi dengan backend, serta menampilkan dokumentasi API menggunakan Swagger UI.

Terdapat satu kendala pada nomor 5 karena script `client` belum tersedia di dalam `package.json`.