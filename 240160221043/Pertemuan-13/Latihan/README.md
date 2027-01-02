# PERTEMUAN 13 – LATIHAN INDIVIDU
## Testing REST API

### Identitas Mahasiswa

- **Nama:** Salwa Ananda Rachmat
- **NIM:** 240160221043
- **Program Studi:** Sistem Informasi
- **Kelas:** SI-IVB
- **Mata Kuliah:** Pemrograman Backend Web

---

## Deskripsi Proyek

Proyek ini menggunakan studi kasus **e-Warungku** dengan Express.js, TypeScript, Prisma ORM, dan SQLite. Pengujian dilakukan menggunakan modul `node:test` dan `tsx`.

## 1. DELETE Menu dengan Status 204 dan 404

Menambahkan endpoint `DELETE /menu/:id`.

- Status **204** diberikan ketika menu berhasil dihapus.
- Status **404** diberikan ketika menu yang ingin dihapus tidak ditemukan.

Pengujian dilakukan dengan memastikan data benar-benar terhapus dari database dan memeriksa respons ketika ID tidak ditemukan.

## 2. Filter Nama Menu Case-Insensitive

Menambahkan filter berdasarkan parameter `nama` pada endpoint `GET /menu`.

Pencarian tidak membedakan huruf besar dan kecil. Contohnya, pencarian `SEBLAK` tetap dapat menemukan menu bernama `Seblak Original`.

Implementasi menggunakan `toLowerCase()` agar pencarian dapat dilakukan tanpa membedakan kapitalisasi huruf.

## 3. Mengubah Pesan Conflict Error

Mengubah pesan default pada fungsi `conflict` menjadi:

`Terjadi bentrok pada data`

Pengujian yang memeriksa kode error tetap dapat berjalan karena kode error (`CONFLICT`) tidak berubah meskipun pesan error diganti.

## 4. Validasi Nama Menu Maksimal 100 Karakter

Menambahkan validasi agar nama menu memiliki panjang minimal 3 dan maksimal 100 karakter.

Pengujian dilakukan dengan mengirim nama menu sepanjang 101 karakter melalui endpoint `POST /menu`.

Hasil yang diharapkan adalah status **400 Bad Request**, dan pengujian berhasil membuktikan bahwa validasi berjalan.

## 5. Pengujian Perubahan Aturan Stok

Latihan ini tidak diterapkan secara langsung karena struktur database e-Warungku berbeda dengan contoh pada materi.

Model `Menu` pada proyek ini menggunakan atribut `tersedia` bertipe Boolean dengan nilai default `true`, bukan atribut jumlah stok.

Karena tidak terdapat atribut jumlah stok, aturan `stok > 0` tidak dapat diuji tanpa menambahkan dan mengubah struktur database. Oleh karena itu, latihan ini dinyatakan tidak relevan dengan model data yang digunakan dan tidak dilakukan perubahan skema hanya untuk memenuhi contoh latihan.

## 6. Menjalankan Pengujian Dua Kali

Pengujian dijalankan menggunakan perintah:

```bash
npm test
```

Hasil pengujian pertama dan kedua:

| Keterangan | Pengujian 1 | Pengujian 2 |
|---|---:|---:|
| Total test | 4 | 4 |
| Pass | 4 | 4 |
| Fail | 0 | 0 |
| Skipped | 0 | 0 |

Kedua pengujian menghasilkan jumlah keberhasilan dan kegagalan yang sama. Hal ini menunjukkan bahwa pengujian berjalan secara konsisten.

## Kesimpulan

Latihan Individu Pertemuan 13 berhasil dikerjakan dengan total **4 pengujian berhasil dan 0 pengujian gagal**. Pengujian mencakup penghapusan menu, pencarian nama menu tanpa membedakan huruf besar dan kecil, serta validasi panjang