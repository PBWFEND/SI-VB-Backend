# Kuis Formatif Pertemuan 9

## 1. Apa perbedaan authentication dan authorization?

Authentication adalah proses memverifikasi identitas pengguna, sedangkan authorization adalah proses menentukan hak akses pengguna terhadap suatu sumber daya.

## 2. Apa fungsi salt pada password hashing?

Salt adalah nilai acak yang ditambahkan saat proses hashing password. Salt membantu membuat hasil hash berbeda meskipun password yang digunakan sama, sehingga mempersulit penggunaan tabel hash yang telah dibuat sebelumnya.

## 3. Mengapa password tidak disimpan sebagai plaintext?

Password tidak disimpan sebagai plaintext agar password asli tidak langsung terbaca jika database bocor. Password sebaiknya disimpan dalam bentuk hash menggunakan algoritma khusus password, seperti `scrypt`.

## 4. Mengapa kegagalan login sebaiknya memakai pesan umum?

Pesan umum mencegah response membocorkan apakah suatu email terdaftar atau tidak. Hal ini mengurangi risiko pihak lain menebak akun yang valid.

## 5. Sebutkan satu perbedaan session dan token.

Session biasanya menyimpan data autentikasi di server dan menggunakan ID session pada client. Token membawa informasi atau klaim yang dapat diverifikasi server, sehingga autentikasi dapat dilakukan tanpa harus menyimpan data session yang sama di server.