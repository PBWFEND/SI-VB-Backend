import type { AddressInfo } from "node:net";

process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.RATE_LIMIT_WINDOW_MS = "60000";
process.env.RATE_LIMIT_MAX = "40";
process.env.RATE_LIMIT_AUTH_MAX = "4";
process.env.RATE_LIMIT_TULIS_MAX = "3";
const { app, prisma } = await import("./app.ts");

const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const BASE = `http://localhost:${(server.address() as AddressInfo).port}`;

const cap = Date.now();
const email = `p11-${cap}@uji.test`;
const password = "password-uji-123";
const kode = `P11-${String(cap).slice(-8)}`;
let gagal = 0;
let nomor = 0;
let token = "";

const cek = (nama: string, lolos: boolean, info: unknown = "") => {
  if (!lolos) gagal += 1;
  console.log(`${lolos ? "LOLOS" : "GAGAL"} ${++nomor}. ${nama} ${info}`);
};

const kirim = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
  const respons = await fetch(BASE + path, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token !== "" && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    ...(body !== undefined && { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
  const teks = await respons.text();
  return { status: respons.status, headers: respons.headers, json: teks.startsWith("{") ? JSON.parse(teks) : undefined };
};

const status = async (nama: string, harapan: number, hasil: ReturnType<typeof kirim>) => {
  const respons = await hasil;
  cek(nama, respons.status === harapan, `-> ${respons.status} (harapan ${harapan})`);
  return respons;
};

try {
  const h = (await kirim("GET", "/health")).headers;
  cek("header nosniff", h.get("x-content-type-options") === "nosniff");
  cek("header X-Frame-Options", h.get("x-frame-options") === "SAMEORIGIN");
  cek("header CSP", h.has("content-security-policy"));
  cek("header X-Request-Id", h.has("x-request-id"));
  cek("X-Powered-By tidak ada", !h.has("x-powered-by"));

  const terdaftar = await kirim("GET", "/health", undefined, { Origin: "http://localhost:5173" });
  cek("origin terdaftar diizinkan", terdaftar.headers.get("access-control-allow-origin") === "http://localhost:5173");
  const asing = await kirim("GET", "/health", undefined, { Origin: "https://evil.test" });
  cek("origin asing tanpa header izin", !asing.headers.has("access-control-allow-origin"), `(status tetap ${asing.status})`);

  await status("register", 201, kirim("POST", "/auth/register", { nama: "Akun Uji", email, password }));
  await prisma.pengguna.update({ where: { email }, data: { role: "staf" } });
  const login = await status("login", 200, kirim("POST", "/auth/login", { email, password }));
  token = login.json.data.token;

  const injeksi = await status("query berisi SQL injection", 200, kirim("GET", `/peralatan?nama=${encodeURIComponent("' OR '1'='1")}`));
  cek("injeksi tidak membocorkan data", injeksi.json.data.total === 0, `(total ${injeksi.json.data.total})`);
  await status("minJumlah=abc", 400, kirim("GET", "/peralatan?minJumlah=abc"));
  await status("nama dikirim dua kali", 400, kirim("GET", "/peralatan?nama=a&nama=b"));
  await status("query tidak dikenal", 400, kirim("GET", "/peralatan?urut=id"));
  await status("id raksasa", 400, kirim("GET", "/peralatan/99999999999999999999"));

  const alat = { nama: "Alat Uji", kode, kondisi: "baik" };
  await status("POST nama terlalu pendek", 400, kirim("POST", "/peralatan", { ...alat, nama: "ab" }));
  await status("POST field tidak dikenal", 400, kirim("POST", "/peralatan", { ...alat, id: 999 }));
  await status("JSON rusak", 400, kirim("POST", "/peralatan", "{rusak"));
  await status("body lebih dari 100kb", 413, kirim("POST", "/peralatan", { nama: "a".repeat(120_000) }));
  await status("POST valid", 201, kirim("POST", "/peralatan", alat));
  await status("POST melebihi batas tulis", 429, kirim("POST", "/peralatan", alat));

  token = "";
  for (let i = 0; i < 2; i += 1) await kirim("POST", "/auth/login", { email, password: "salah-sekali" });
  await status("login melebihi batas auth", 429, kirim("POST", "/auth/login", { email, password: "salah-sekali" }));

  let terakhir = await kirim("GET", "/health");
  for (let i = 0; i < 45 && terakhir.status !== 429; i += 1) terakhir = await kirim("GET", "/health");
  cek("batas global menghasilkan 429", terakhir.status === 429 && terakhir.json?.success === false, `-> ${terakhir.status}`);
} finally {
  await prisma.peralatan.deleteMany({ where: { kode } });
  await prisma.pengguna.deleteMany({ where: { email } });
  await prisma.$disconnect();
  server.close();
}

console.log(gagal === 0 ? `SEMUA ${nomor} PENGUJIAN LOLOS` : `${gagal} PENGUJIAN GAGAL`);
if (gagal > 0) process.exitCode = 1;
