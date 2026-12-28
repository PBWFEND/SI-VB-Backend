// Pertemuan 15: pemeriksaan sebelum deploy. Exit code 1 jika ada masalah
import "dotenv/config";
import { existsSync } from "node:fs";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "../src/config/baca.ts";

const masalah: string[] = [];
const [mayor, minor] = process.versions.node.split(".").map(Number);
if (mayor < 22 || (mayor === 22 && minor < 12)) masalah.push(`Node.js minimal 22.12 (terpasang ${process.versions.node})`);

let konfigurasi: ReturnType<typeof bacaKonfigurasi> | undefined;
try {
  konfigurasi = bacaKonfigurasi(process.env);
} catch (galat) {
  if (!(galat instanceof KonfigurasiError)) throw galat;
  masalah.push(...galat.masalah);
}

const buildSiap = existsSync(new URL("../dist/server.js", import.meta.url));
const lingkungan = konfigurasi?.nodeEnv ?? (process.env.NODE_ENV ?? "").trim();
if (lingkungan === "production" && !buildSiap) masalah.push("dist/server.js belum ada, jalankan npm run build");

// JWT_SECRET sengaja tidak pernah dicetak
console.log(JSON.stringify({
  node: process.versions.node,
  lingkungan: konfigurasi?.nodeEnv ?? "(tidak valid)",
  port: konfigurasi?.port ?? "-",
  databaseUrl: konfigurasi ? samarkanDatabaseUrl(konfigurasi.databaseUrl) : "-",
  buildSiap,
  masalah,
}, null, 2));

if (masalah.length > 0) {
  console.error(`preflight gagal: ${masalah.length} masalah`);
  process.exitCode = 1;
} else {
  console.log("preflight lulus");
}
