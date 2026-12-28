// UAS: satu alur utama dan kasus negatif, memakai database sementara (dev.db tidak disentuh)
import "dotenv/config";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import Database from "better-sqlite3";

const PORT = 3998;
const FILE_DB = `prisma/skenario-${process.pid}.db`;
const db = new Database(FILE_DB);
for (const nama of readdirSync("prisma/migrations").filter((n) => /^\d/.test(n)).sort()) {
  db.exec(readFileSync(`prisma/migrations/${nama}/migration.sql`, "utf8"));
}
db.close();

let server;
const nyalakan = async () => {
  server = spawn(process.execPath, ["dist/server.js"], {
    env: {
      ...process.env, PORT: String(PORT), DATABASE_URL: `file:./${FILE_DB}`, LOG_LEVEL: "info",
      RATE_LIMIT_MAX: "100", RATE_LIMIT_AUTH_MAX: "100", RATE_LIMIT_TULIS_MAX: "100",
    },
    stdio: ["ignore", "pipe", "ignore"],
  });
  await new Promise((siap, gagal) => {
    server.once("exit", () => gagal(new Error("server gagal start, sudah npm run build?")));
    server.stdout.on("data", (data) => String(data).includes("server berjalan") && siap());
  });
};
const matikan = async () => {
  const keluar = once(server, "exit");
  server.kill();
  await keluar;
};

let gagal = 0;
const cek = async (nama, method, path, harapan, body, token) => {
  const respons = await fetch(`http://127.0.0.1:${PORT}${path}`, {
    method,
    headers: { ...(body && { "Content-Type": "application/json" }), ...(token && { Authorization: `Bearer ${token}` }) },
    ...(body && { body: JSON.stringify(body) }),
  });
  const teks = await respons.text();
  const isi = teks ? JSON.parse(teks) : {};
  const lulus = respons.status === harapan;
  if (!lulus) gagal++;
  console.log(`${lulus ? "LULUS" : "GAGAL"} ${nama}: ${method} ${path} -> ${respons.status}${isi.code ? ` ${isi.code}` : ""}`);
  return isi.data;
};

await nyalakan();
try {
  const akun = (email) => ({ nama: "Penguji", email, password: "contoh-password" });
  const masuk = async (email) =>
    (await cek("login", "POST", "/auth/login", 200, { email, password: "contoh-password" }))?.token;

  await cek("server hidup", "GET", "/health", 200);
  await cek("siap", "GET", "/ready", 200);
  await cek("daftar akun staf", "POST", "/auth/register", 201, akun("staf@uji.test"));
  await cek("daftar akun mahasiswa", "POST", "/auth/register", 201, akun("mhs@uji.test"));
  const ubahRole = new Database(FILE_DB);
  ubahRole.prepare("UPDATE pengguna SET role = 'staf' WHERE email = ?").run("staf@uji.test");
  ubahRole.close();
  const staf = await masuk("staf@uji.test");
  const mhs = await masuk("mhs@uji.test");

  const alat = { nama: "Mikroskop Binokuler", kode: "LAB-001", kondisi: "baik", jumlah: 5 };
  const baru = await cek("buat data", "POST", "/peralatan", 201, alat, staf);
  const alamat = `/peralatan/${baru?.id}`;
  await matikan();
  await nyalakan();
  await cek("data tetap ada setelah restart", "GET", alamat, 200, undefined, staf);
  await cek("ubah data", "PATCH", alamat, 200, { kondisi: "rusak" }, staf);
  await cek("input salah", "POST", "/peralatan", 400, {}, staf);
  await cek("kode duplikat", "POST", "/peralatan", 409, alat, staf);
  await cek("tanpa token", "GET", "/peralatan", 401);
  await cek("role tidak diizinkan", "POST", "/peralatan", 403, alat, mhs);
  await cek("hapus data", "DELETE", alamat, 204, undefined, staf);
  await cek("data sudah tidak ada", "GET", alamat, 404, undefined, staf);
  await cek("endpoint asing", "GET", "/tidak-ada", 404);
} finally {
  await matikan();
  rmSync(FILE_DB, { force: true });
}
console.log(gagal === 0 ? "SKENARIO LULUS" : `SKENARIO GAGAL: ${gagal}`);
process.exitCode = gagal === 0 ? 0 : 1;
