// Pertemuan 12 dan 15: konfigurasi proses, dibaca sekali lalu dibekukan
import "dotenv/config";
import { bacaKonfigurasi, KonfigurasiError } from "./baca.ts";

const muat = () => {
  try {
    return bacaKonfigurasi(process.env);
  } catch (galat) {
    if (!(galat instanceof KonfigurasiError)) throw galat;
    // Logger belum bisa dipakai karena butuh konfigurasi
    process.stderr.write(`${JSON.stringify({ waktu: new Date().toISOString(), tingkat: "error", pesan: "konfigurasi tidak valid", masalah: galat.masalah })}\n`);
    process.exit(1);
  }
};

export const konfigurasi = muat();
