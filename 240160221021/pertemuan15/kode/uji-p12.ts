import { spawnSync } from "node:child_process";
import type { AddressInfo } from "node:net";

process.env.LOG_LEVEL = "info";
process.env.RATE_LIMIT_MAX = "100";

// Tangkap log supaya bisa diperiksa, tetap ditampilkan di terminal
const log: string[] = [];
for (const aliran of [process.stdout, process.stderr]) {
  const asli = aliran.write.bind(aliran);
  aliran.write = ((teks: string) => (log.push(String(teks)), asli(teks))) as typeof aliran.write;
}

const { app, prisma } = await import("./app.ts");
const { logger } = await import("./src/logger/logger.ts");
const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const BASE = `http://localhost:${(server.address() as AddressInfo).port}`;

const email = `p12-${Date.now()}@uji.test`;
const password = "password-uji-123";
let gagal = 0;
let nomor = 0;
const cek = (nama: string, lolos: boolean) => {
  if (!lolos) gagal += 1;
  console.log(`${lolos ? "LOLOS" : "GAGAL"} ${++nomor}. ${nama}`);
};

const uji = async (nama: string, status: number, code: string, path: string, body?: string, token = "") => {
  const respons = await fetch(BASE + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    ...(body !== undefined && { body }),
  });
  const json = await respons.json();
  const idSama = json.requestId === respons.headers.get("x-request-id");
  cek(`${nama} -> ${respons.status} ${json.code}`, respons.status === status && json.code === code && idSama);
};

const kirim = (path: string, body: object) =>
  fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

try {
  await kirim("/auth/register", { nama: "Akun Uji", email, password });
  const token = (await (await kirim("/auth/login", { email, password })).json()).data.token;

  await uji("endpoint tidak ada", 404, "NOT_FOUND", "/tidak-ada");
  await uji("tanpa token", 401, "UNAUTHORIZED", "/peralatan");
  await uji("role bukan staf", 403, "FORBIDDEN", "/peralatan", "{}", token);
  await uji("id tidak ada", 404, "NOT_FOUND", "/peralatan/999999", undefined, token);
  await uji("query salah", 400, "VALIDATION_ERROR", "/peralatan?minJumlah=abc", undefined, token);
  await uji("JSON rusak", 400, "VALIDATION_ERROR", "/auth/login", "{rusak");
  await uji("email dipakai", 409, "CONFLICT", "/auth/register", JSON.stringify({ nama: "Akun Uji", email, password }));

  logger.warn("uji redaksi", { password: "rahasia-asli", data: { token: "token-asli" } });
  const semua = log.join("");
  cek("password dan token disamarkan", semua.includes("[REDACTED]") && !semua.includes("rahasia-asli") && !semua.includes("token-asli"));
  cek("password asli tidak ada di log", !semua.includes(password));
  cek("log akses memuat durasiMs", semua.includes("durasiMs"));

  const salah = spawnSync(process.execPath, ["--experimental-strip-types", "server.ts"], {
    env: { ...process.env, PORT: "abc" },
    encoding: "utf8",
  });
  cek("PORT=abc menghentikan proses", salah.status !== 0 && salah.stderr.includes("Konfigurasi PORT"));
} finally {
  await prisma.pengguna.deleteMany({ where: { email } });
  await prisma.$disconnect();
  server.close();
}

console.log(gagal === 0 ? `SEMUA ${nomor} PENGUJIAN LOLOS` : `${gagal} PENGUJIAN GAGAL`);
if (gagal > 0) process.exitCode = 1;
