// Pertemuan 14: client yang membaca kontrak dari server, lalu memeriksa status dan skema sebelum memakai data
import { randomUUID } from "node:crypto";
import { cocokSkema } from "./src/docs/skema.ts";

const BASE = process.env.BASE_URL ?? "http://localhost:3008";
const dokumen = await (await fetch(`${BASE}/openapi.json`)).json();
console.log(`1. Kontrak dibaca: ${dokumen.info.title} ${dokumen.info.version}`);

// /peralatan/999999 dipetakan ke /peralatan/{id}, query dibuang lebih dulu
const templatePath = (path: string) => {
  const unsur = path.split("?")[0].split("/");
  return Object.keys(dokumen.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length && pola.every((b, i) => b.startsWith("{") || b === unsur[i]);
  });
};

let nomor = 1;
const panggil = async (method: string, path: string, body?: object, token?: string) => {
  const respons = await fetch(BASE + path, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  const template = templatePath(path);
  const kontrak = template && dokumen.paths[template][method.toLowerCase()]?.responses[respons.status];
  if (!kontrak) throw new Error(`Status ${respons.status} tidak terdokumentasi untuk ${method} ${path}`);

  const isi = await respons.json();
  const skema = kontrak.content["application/json"].schema;
  if (!cocokSkema(skema, isi, dokumen.components.schemas)) {
    throw new Error(`Body ${method} ${path} tidak sesuai skema ${skema.$ref}`);
  }
  console.log(`${++nomor}. ${method} ${path} -> ${respons.status} ${isi.code ?? "OK"} (sesuai kontrak)`);
  return { status: respons.status, isi };
};

const email = `client-${Date.now()}@uji.test`;
const password = randomUUID();

await panggil("GET", "/health");
await panggil("POST", "/auth/register", { nama: "Client Demo", email, password });
const login = await panggil("POST", "/auth/login", { email, password });
if (login.status !== 200) throw new Error("Login gagal, data tidak dipakai. Tunggu 1 menit lalu ulangi.");
const { token } = login.isi.data;

const daftar = await panggil("GET", "/peralatan", undefined, token);
if (daftar.status === 200) console.log(`   total peralatan: ${daftar.isi.data.total}`);
await panggil("GET", "/peralatan/999999", undefined, token);
await panggil("GET", "/peralatan?minJumlah=abc", undefined, token);
await panggil("POST", "/peralatan", { nama: "Gelas Ukur", kode: "LAB-999", kondisi: "baik" }, token);
await panggil("GET", "/peralatan");
console.log("Selesai: semua response sesuai kontrak");
