# Latihan Individu – API Perpustakaan — Autentikasi JWT & RBAC (`anggota`, `admin`, `staf`)

**Nama:** Rasya Putri Ramadhani  
**NIM:** 240160221055  
**Kelas:** SI-5B

Dokumentasi ini sesuai dengan implementasi proyek saat ini (Express 5, Prisma 7, SQLite, TypeScript).

## 1. Role Pengguna & Skema Database

Pada [`prisma/schema.prisma`](prisma/schema.prisma), model `Pengguna` memiliki `enum Role` dengan tiga nilai dan default `anggota`:

```prisma
enum Role {
  anggota
  admin
  staf
}

model Pengguna {
  id           Int       @id @default(autoincrement())
  nama         String
  email        String    @unique
  passwordHash String?
  role         Role      @default(anggota)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  pinjaman     Pinjaman[]
}
```

Perubahan skema diterapkan melalui migrasi [`prisma/migrations/20261227025447_add_user_role/migration.sql`](prisma/migrations/20261227025447_add_user_role/migration.sql) tanpa menghapus data lama (seluruh baris lama diberi default `role = 'anggota'`).

### Akun Seed

[`prisma/seed.ts`](prisma/seed.ts) mengisi tiga akun dengan role berbeda dan password hash `scrypt` bersalt unik (`process.env.SEED_DEFAULT_PASSWORD || "Password123!"`):

| ID | Nama | Email | Role |
|---|---|---|---|
| 1 | Andi Saputra | `andi@email.com` | `anggota` |
| 2 | Siti Rahma | `siti@email.com` | `admin` |
| 3 | Budi Santoso | `budi@email.com` | `staf` |

> **Catatan keamanan:** Registrasi publik (`POST /auth/register`) selalu menetapkan `role: "anggota"` di [`src/services/auth.service.ts`](src/services/auth.service.ts) dan mengabaikan field `role` dari request body agar pengguna tidak dapat menaikkan hak akses sendiri (*privilege escalation*).
> Field `passwordHash` juga tidak dikembalikan pada response `POST /auth/register`, `POST /auth/login`, `GET /pengguna`, maupun relasi `pengguna` di `/pinjaman`.

---

## 2. Konfigurasi Environment

Salin [`.env.example`](.env.example) menjadi `.env` (`.env` sudah diabaikan di `.gitignore`):

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="ganti-dengan-secret-acak-minimal-32-byte"
JWT_EXPIRES_IN_SECONDS=900
```

- `JWT_SECRET`: kunci rahasia untuk menandatangani dan memverifikasi JWT `HS256` di [`src/utils/jwt.ts`](src/utils/jwt.ts).
- `JWT_EXPIRES_IN_SECONDS`: masa berlaku access token dalam detik. Default aplikasi adalah `900` detik (**15 menit**).

---

## 3. Endpoint Autentikasi & Khusus Role `staf`

| Method & Path | Akses | Keterangan |
|---|---|---|
| `GET /health` | Publik | Cek status server |
| `POST /auth/register` | Publik | Daftar akun baru (selalu `role: "anggota"`) |
| `POST /auth/login` | Publik | Verifikasi email + password, mengembalikan JWT (`token`, `expiresIn: 900`, `data`) |
| `GET /staf/ringkasan` | **Hanya `staf`** | Ringkasan operasional perpustakaan (`totalBuku`, `totalPengguna`, `pinjamanAktif`, `pinjamanSelesai`, `stokMenipis`, `diaksesOleh`) |

Route khusus staf didefinisikan di [`src/routes/staf.routes.ts`](src/routes/staf.routes.ts):

```ts
router.get("/ringkasan", authenticate, authorizeRoles("staf"), getStafRingkasan);
```

### Alur Middleware ([`src/middleware/auth.middleware.ts`](src/middleware/auth.middleware.ts))

1. **`authenticate`**
   - Tidak ada header `Authorization` → `401` `"Token autentikasi wajib disertakan"`
   - Format bukan `Bearer <token>` → `401` `"Format header Authorization harus Bearer <token>"`
   - Token rusak / struktur salah / signature palsu / payload diubah / header bukan `HS256`+`JWT` → `401` `"Token tidak valid atau rusak"`
   - Klaim `exp` sudah lewat (`exp <= nowSeconds`) → `401` `"Token sudah kedaluwarsa"`
   - Token valid → payload (`sub`, `email`, `role`, `iat`, `exp`) disimpan ke `req.user`
2. **`authorizeRoles("staf")`**
   - `req.user` belum ada → `401` `"Autentikasi diperlukan"`
   - `req.user.role !== "staf"` (misalnya `anggota` atau `admin`) → `403` `"Akses ditolak: role tidak sesuai"`
   - Role sesuai (`staf`) → lanjut ke `getStafRingkasan` (`200`)

### Contoh Payload JWT (`HS256`)

```json
{
  "sub": 3,
  "email": "budi@email.com",
  "role": "staf",
  "iat": 1798338000,
  "exp": 1798338900
}
```

### Menjalankan Server & Pengujian

```bash
npm run dev      # menjalankan server (tsx watch server.ts)
npm test         # menjalankan tsx --test tests/rbac-and-jwt.test.ts
npx tsc --noEmit # pengecekan tipe TypeScript
```

---

## 4. Hasil Pengujian ([`tests/rbac-and-jwt.test.ts`](tests/rbac-and-jwt.test.ts))

Seluruh **8/8 pengujian** lulus (`fail 0`) dan `npx tsc --noEmit` lulus tanpa error:

| No | Skenario Uji | Status HTTP | Pesan / Hasil | Hasil |
|---|---|---|---|---|
| 1 | Login valid untuk `anggota`, `admin`, dan `staf` | `200` | Mengembalikan JWT valid, `expiresIn: 900`, `exp - iat === 900`, tanpa `passwordHash` | Lulus |
| 2 | Login salah (password salah & email tidak terdaftar) | `401` | `"Email atau password salah"` | Lulus |
| 3 | Akses `GET /staf/ringkasan` **tanpa token** / format bukan `Bearer` / `Bearer ` kosong | `401` | Ditolak sebelum masuk controller | Lulus |
| 4 | Akses `GET /staf/ringkasan` dengan **token rusak** (format acak, `a.b.c`, signature palsu, payload dimodifikasi dari `anggota` ke `staf`, base64url invalid) | `401` | `"Token tidak valid atau rusak"` | Lulus |
| 5 | Akses `GET /staf/ringkasan` dengan **token kedaluwarsa** (`exp` sudah lewat) | `401` | `"Token sudah kedaluwarsa"` (`TokenError: TOKEN_EXPIRED`) | Lulus |
| 6 | Akses `GET /staf/ringkasan` dengan **role tidak sesuai** (`anggota` dan `admin`) | `403` | `"Akses ditolak: role tidak sesuai"` | Lulus |
| 7 | Akses `GET /staf/ringkasan` dengan role `staf` | `200` | `"Ringkasan operasional staf berhasil diambil"` beserta metrik & `diaksesOleh` | Lulus |
| 8 | Registrasi publik mengirim `role: "staf"` di body | `201` | Role tetap dipaksa `"anggota"` (mencegah eskalasi hak akses) | Lulus |

---

## 5. Mengapa Klaim `exp` Harus Diverifikasi pada Setiap Request

Pada implementasi ini ([`src/utils/jwt.ts`](src/utils/jwt.ts)), `verifyAccessToken()` selalu memeriksa:

```ts
const nowSeconds = Math.floor(Date.now() / 1000);
if (exp <= nowSeconds) {
  throw new TokenError("TOKEN_EXPIRED", "Token sudah kedaluwarsa");
}
```

Alasan mengapa klaim `exp` wajib diverifikasi di **setiap request**:

1. **JWT bersifat *stateless***  
   Server tidak menyimpan daftar sesi aktif di memori/database untuk setiap access token. Satu-satunya mekanisme bawaan yang membatasi umur token setelah diterbitkan adalah klaim `exp`. Jika `exp` tidak dicek pada setiap request, sebuah token dengan signature valid akan berlaku **selamanya** meski seharusnya sudah mati.
2. **Validitas signature tidak menjamin token masih berlaku**  
   Fungsi HMAC (`HS256`) hanya membuktikan bahwa header dan payload tidak diubah sejak ditandatangani oleh server. Token yang dicuri dua hari lalu tetap memiliki signature yang sah secara kriptografis, sehingga tanpa pengecekan `exp <= nowSeconds`, token lama tersebut tetap lolos autentikasi.
3. **Klien tidak boleh dipercaya**  
   Meskipun frontend biasanya mengecek `exp` atau menghapus token saat logout, penyerang dapat langsung memanggil API menggunakan `curl`, Postman, atau skrip dengan token lama. Penegakan kedaluwarsa hanya sah jika dilakukan di sisi server pada setiap request yang dilindungi.
4. **Mencegah akses berkepanjangan saat token bocor atau hak akses berubah**  
   Pada aplikasi ini, `role` dibaca dari payload token. Jika sebuah akun `staf` dicabut aksesnya atau tokennya bocor, verifikasi `exp` pada setiap request memastikan akses otomatis berhenti begitu masa berlaku token habis.

---

## 6. Perbandingan Dampak Access Token: 15 Menit vs 24 Jam Saat Token Bocor

Karena JWT bersifat *stateless*, token yang sudah terlanjur bocor (misalnya lewat log, proxy, XSS, atau screenshot) tetap dapat dipakai sampai klaim `exp`-nya habis — kecuali server menambahkan mekanisme *revocation/denylist* tambahan atau mengganti `JWT_SECRET` (yang sekaligus memaksa semua pengguna logout).

| Aspek | Access Token 15 Menit (`900` detik — konfigurasi proyek ini) | Access Token 24 Jam (`86.400` detik) |
|---|---|---|
| **Jendela penyalahgunaan (*attack window*)** | Maksimal **15 menit** sejak token diterbitkan (bahkan lebih singkat jika bocor di tengah masa pakai). | Maksimal **24 jam** — **96× lebih lama** dibanding 15 menit. |
| **Dampak kebocoran token role `staf`** | Kesempatan penyerang membaca `GET /staf/ringkasan` atau menyalahgunakan fitur istimewa sangat sempit. | Penyerang memiliki satu hari penuh untuk memanen data operasional, memetakan pola API, dan melakukan aksi berulang tanpa login ulang. |
| **Dampak perubahan/pencabutan role** | Bila role akun `staf` diturunkan menjadi `anggota`, klaim `role: "staf"` lama maksimal aktif 15 menit. | Klaim `role: "staf"` lama tetap berlaku hingga 24 jam kecuali ada pengecekan DB atau *revocation list*. |
| **Kebutuhan respons insiden** | Risiko operasional dapat cepat mereda saat token kedaluwarsa alami; rotasi darurat tetap penting jika kebocoran besar. | Jauh lebih mendesak untuk membangun *blacklist/denylist* atau merotasi `JWT_SECRET` (berdampak memutus semua sesi pengguna sah). |
| **Kemudahan pengalaman pengguna (UX)** | Membutuhkan login ulang lebih sering **atau** mekanisme *refresh token* (mis. disimpan di cookie `HttpOnly` yang bisa dicabut di DB). | Lebih jarang meminta login ulang tanpa *refresh token*, tetapi mengorbankan keamanan secara signifikan. |

**Kesimpulan:** Pada aplikasi ini, `JWT_EXPIRES_IN_SECONDS=900` (15 menit) dipilih karena secara drastis memperkecil jendela waktu penyalahgunaan ketika token bocor dibanding 24 jam (**96× lebih singkat**). Untuk aplikasi produksi yang juga menginginkan sesi panjang yang nyaman, praktik terbaiknya adalah mempertahankan access token berumur pendek (15 menit) dan memadukannya dengan *refresh token* yang dapat dicabut (*revocable*) di server.
