import jwt from "jsonwebtoken";
import type { AddressInfo } from "node:net";
process.env.RATE_LIMIT_MAX = "1000";
process.env.RATE_LIMIT_AUTH_MAX = "1000";
process.env.RATE_LIMIT_TULIS_MAX = "1000";
const { app, prisma } = await import("./app.ts");

const server = app.listen(0);
await new Promise((resolve) => server.once("listening", resolve));
const BASE = `http://localhost:${(server.address() as AddressInfo).port}`;

const cap = Date.now();
const emailMhs = `mhs-${cap}@uji.test`;
const emailStaf = `staf-${cap}@uji.test`;
const password = "password-uji-123";
const kode = `UJI-${String(cap).slice(-8)}`;
let gagal = 0;
let nomor = 0;

const kirim = async (method: string, path: string, token?: string, body?: unknown) => {
  const respons = await fetch(BASE + path, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token !== undefined && { Authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const teks = await respons.text();
  return { status: respons.status, data: teks ? JSON.parse(teks).data : undefined };
};

const cek = async (nama: string, harapan: number, hasil: ReturnType<typeof kirim>) => {
  const respons = await hasil;
  const lolos = respons.status === harapan;
  if (!lolos) gagal += 1;
  console.log(`${lolos ? "LOLOS" : "GAGAL"} ${++nomor}. ${nama} -> ${respons.status} (harapan ${harapan})`);
  return respons;
};

try {
  const akun = { nama: "Akun Uji", password };
  const alat = { nama: "Alat Uji", kode, kondisi: "baik" };

  await cek("register dengan field role", 400, kirim("POST", "/auth/register", undefined, { ...akun, email: emailMhs, role: "staf" }));
  await cek("register mahasiswa", 201, kirim("POST", "/auth/register", undefined, { ...akun, email: emailMhs }));
  await cek("register calon staf", 201, kirim("POST", "/auth/register", undefined, { ...akun, email: emailStaf }));
  await prisma.pengguna.update({ where: { email: emailStaf }, data: { role: "staf" } });
  await cek("login password salah", 401, kirim("POST", "/auth/login", undefined, { email: emailMhs, password: "salah-sekali" }));

  const mhs = (await cek("login mahasiswa", 200, kirim("POST", "/auth/login", undefined, { email: emailMhs, password }))).data;
  const staf = (await cek("login staf", 200, kirim("POST", "/auth/login", undefined, { email: emailStaf, password }))).data;

  await cek("GET /auth/me dengan token", 200, kirim("GET", "/auth/me", mhs.token));
  await cek("GET /auth/me tanpa token", 401, kirim("GET", "/auth/me"));
  await cek("GET /peralatan tanpa token", 401, kirim("GET", "/peralatan"));
  await cek("GET /peralatan token mahasiswa", 200, kirim("GET", "/peralatan", mhs.token));

  const [header, payload, signature] = mhs.token.split(".");
  const rusak = `${header}.${payload}.${signature.startsWith("A") ? "B" : "A"}${signature.slice(1)}`;
  await cek("token signature diubah", 401, kirim("GET", "/peralatan", rusak));

  const isi = JSON.parse(Buffer.from(payload, "base64url").toString());
  const palsu = `${header}.${Buffer.from(JSON.stringify({ ...isi, role: "staf" })).toString("base64url")}.${signature}`;
  await cek("payload diubah menjadi staf", 401, kirim("POST", "/peralatan", palsu, alat));

  const kedaluwarsa = jwt.sign({ sub: mhs.id, role: "mahasiswa", exp: Math.floor(cap / 1000) - 60 }, process.env.JWT_SECRET as string);
  await cek("token kedaluwarsa", 401, kirim("GET", "/peralatan", kedaluwarsa));

  const secretLain = jwt.sign({ sub: mhs.id, role: "staf" }, "secret-lain-yang-bukan-milik-server-123", { expiresIn: "5m" });
  await cek("token dari secret lain", 401, kirim("GET", "/peralatan", secretLain));

  await cek("POST /peralatan token mahasiswa", 403, kirim("POST", "/peralatan", mhs.token, alat));
  const baru = (await cek("POST /peralatan token staf", 201, kirim("POST", "/peralatan", staf.token, alat))).data;
  await cek("PATCH token mahasiswa", 403, kirim("PATCH", `/peralatan/${baru.id}`, mhs.token, { kondisi: "rusak" }));
  await cek("PATCH token staf", 200, kirim("PATCH", `/peralatan/${baru.id}`, staf.token, { kondisi: "rusak" }));
  await cek("DELETE token mahasiswa", 403, kirim("DELETE", `/peralatan/${baru.id}`, mhs.token));
  await cek("DELETE token staf", 204, kirim("DELETE", `/peralatan/${baru.id}`, staf.token));
} finally {
  await prisma.peralatan.deleteMany({ where: { kode } });
  await prisma.pengguna.deleteMany({ where: { email: { in: [emailMhs, emailStaf] } } });
  await prisma.$disconnect();
  server.close();
}

console.log(gagal === 0 ? `SEMUA ${nomor} PENGUJIAN LOLOS` : `${gagal} PENGUJIAN GAGAL`);
if (gagal > 0) process.exitCode = 1;
