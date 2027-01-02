# PERTEMUAN 13 – OUTPUT PEMBELAJARAN
## Tugas Test Suite Endpoint Utama

### Identitas Mahasiswa

- **Nama:** Salwa Ananda Rachmat
- **NIM:** 240160221043
- **Program Studi:** Sistem Informasi
- **Kelas:** SI-IVB
- **Mata Kuliah:** Pemrograman Backend Web

---

## 1. Deskripsi Proyek

Proyek ini menggunakan studi kasus **e-Warungku**, yaitu aplikasi pengelolaan menu warung berbasis REST API.

Pengujian dilakukan menggunakan Express.js, TypeScript, Prisma ORM, SQLite, serta modul `node:test` dengan bantuan `tsx`.

## 2. Cakupan Pengujian Endpoint

Terdapat tiga endpoint utama yang diuji. Setiap endpoint memiliki satu kasus positif dan dua kasus negatif.

### A. GET /menu/:id

Digunakan untuk mengambil detail menu berdasarkan ID.

| Skenario | Hasil yang Diharapkan |
|---|---|
| Mengambil menu dengan ID valid | 200 OK |
| Mengambil menu yang tidak ditemukan | 404 Not Found |
| Menggunakan ID tidak valid | 400 Bad Request |

### B. POST /menu

Digunakan untuk menambahkan menu baru.

| Skenario | Hasil yang Diharapkan |
|---|---|
| Menambahkan menu dengan data valid | 201 Created |
| Nama menu lebih dari 100 karakter | 400 Bad Request |
| Harga menu bernilai 0 | 400 Bad Request |

### C. DELETE /menu/:id

Digunakan untuk menghapus menu berdasarkan ID.

| Skenario | Hasil yang Diharapkan |
|---|---|
| Menghapus menu dengan ID valid | 204 No Content |
| Menghapus menu yang tidak ditemukan | 404 Not Found |
| Menggunakan ID tidak valid | 400 Bad Request |

## 3. Pengujian Kontrak Response

Pengujian kontrak dilakukan untuk memastikan struktur response error sesuai dengan format yang telah ditentukan aplikasi.

Pengujian menggunakan endpoint `GET /menu/999999` dan memeriksa:

- Status HTTP: `404`
- `success`: `false`
- `code`: `NOT_FOUND`
- `message`: bertipe string.

Dengan demikian, pengujian tidak hanya memeriksa status HTTP, tetapi juga memastikan kode error dan struktur response sesuai kontrak API.

Contoh response:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Menu tidak ditemukan"
}
```

## 4. Pengujian Konsistensi

Pengujian dilakukan dengan memanggil endpoint `GET /menu/:id` sebanyak dua kali menggunakan ID menu yang sama.

Hasil kedua pemanggilan dibandingkan menggunakan `assert.deepEqual()` untuk memastikan status dan isi response tetap sama.

Selain itu, seluruh test suite dijalankan dua kali untuk membuktikan konsistensi hasil pengujian.

## 5. Pengujian Filter Nama Menu

Pengujian tambahan dilakukan pada endpoint `GET /menu?nama=SEBLAK`.

Tujuannya memastikan pencarian nama menu tidak membedakan huruf besar dan kecil. Contohnya, pencarian `SEBLAK` tetap dapat menemukan menu `Seblak Original`.

## 6. Hasil Pengujian

Pengujian dilakukan sebanyak dua kali.

| Keterangan | Pengujian 1 | Pengujian 2 |
|---|---:|---:|
| Total test | 12 | 12 |
| Pass | 12 | 12 |
| Fail | 0 | 0 |
| Skipped | 0 | 0 |

Hasil menunjukkan seluruh pengujian berhasil tanpa kegagalan.

Pemeriksaan TypeScript menggunakan `npx tsc --noEmit` juga berhasil tanpa menampilkan error.

## 7. Cara Menjalankan Test

Pastikan seluruh dependency sudah terpasang dan database pengujian sudah disiapkan.

Jalankan perintah berikut dari direktori proyek:

```bash
npm test
```

Untuk pemeriksaan TypeScript:

```bash
npx tsc --noEmit
```

File pengujian terdapat pada:

```text
tests/
└── menu.test.ts
```

Pengujian menggunakan `node:test` sehingga tidak memerlukan koleksi Postman untuk menjalankan test suite ini.

## 8. Kesimpulan

Test suite pada proyek e-Warungku telah memenuhi cakupan minimum tugas Output Pembelajaran Pertemuan 13.

Pengujian mencakup tiga endpoint utama dengan masing-masing satu kasus positif dan dua kasus negatif, pengujian kontrak response error, serta pengujian konsistensi.

Total terdapat **12 pengujian dengan 12 berhasil dan 0 gagal**. Hasil yang sama diperoleh pada dua kali pelaksanaan pengujian.