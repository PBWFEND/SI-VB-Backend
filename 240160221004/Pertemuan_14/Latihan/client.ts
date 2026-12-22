/**
 * Pertemuan 14 — Client integrasi yang memakai dokumen OpenAPI sebagai kontrak.
 *
 * Instruksi 5: client dijalankan dua kali dan keluarannya dibandingkan.
 * Output dapat berbeda ketika server masih menyimpan data dari proses sebelumnya
 * (misalnya buku yang dibuat pada langkah 3), sehingga langkah 4 bisa menampilkan
 * daftar yang berbeda. Hal ini menunjukkan bahwa client mengonsumsi state server.
 *
 * Instruksi 3: validasi skema `ResponsError` akan gagal karena enum dokumen
 * hanya menerima INTERNAL, sedangkan server mengirim VALIDATION_ERROR.
 * Client akan melaporkan kegagalan tersebut pada langkah 6.
 */

import { cocokSkema } from "./src/docs/skema.ts";
import { dokumenOpenAPI } from "./src/docs/openapi.ts";

const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";

const skemaDokumen = dokumenOpenAPI.components.schemas;

const pathKontrak = (path: string): string => path.split("?")[0] ?? path;

const templatePath = (path: string): string | undefined => {
  const unsur = pathKontrak(path).split("/");
  return Object.keys(dokumenOpenAPI.paths).find((template) => {
    const pola = template.split("/");
    return pola.length === unsur.length
      && pola.every((bagian, indeks) => bagian.startsWith("{") || bagian === unsur[indeks]);
  });
};

const statusTerdokumentasi = (path: string, method: string): number[] => {
  const template = templatePath(path);
  if (template === undefined) return [];
  const operasi = dokumenOpenAPI.paths[template]?.[method];
  if (operasi === undefined) return [];
  return Object.keys(operasi.responses).map(Number);
};

const pastikanStatus = (path: string, method: string, status: number): void => {
  const daftar = statusTerdokumentasi(path, method);
  if (!daftar.includes(status)) {
    throw new Error(`Status ${status} untuk ${method.toUpperCase()} ${templatePath(path) ?? pathKontrak(path)} tidak terdokumentasi`);
  }
};

const pastikanSkema = (nama: string, nilai: unknown): void => {
  const skema = skemaDokumen[nama];
  if (skema === undefined || !cocokSkema({ $ref: `#/components/schemas/${nama}` }, nilai, skemaDokumen)) {
    throw new Error(`Response tidak sesuai dengan skema ${nama}`);
  }
};

const panggil = async (
  path: string,
  method: string,
  init: RequestInit = {},
): Promise<{ status: number; body: unknown }> => {
  const response = await fetch(`${baseUrl}${path}`, init);
  const teks = await response.text();
  const body: unknown = teks === "" ? undefined : JSON.parse(teks) as unknown;
  pastikanStatus(path, method, response.status);
  return { status: response.status, body };
};

const laporkan = (langkah: string, keterangan: string): void => {
  process.stdout.write(`${langkah}: ${keterangan}\n`);
};

const jalankan = async (): Promise<void> => {
  const kontrak = await panggil("/openapi.json", "get");
  const dokumen = kontrak.body;
  if (dokumen === null || typeof dokumen !== "object") {
    throw new Error("Dokumen OpenAPI bukan objek");
  }
  laporkan("1. Kontrak", `OpenAPI ${dokumenOpenAPI.openapi}, ${Object.keys(dokumenOpenAPI.paths).length} path`);

  const sehat = await panggil("/health", "get");
  pastikanSkema("ResponsSehat", sehat.body);
  laporkan("2. Kesehatan", `status ${sehat.status}`);

  // Instruksi 5: data yang dibuat pada langkah ini akan bertambah setiap kali
  // client dijalankan ulang, sehingga daftar pada langkah 4 bisa berbeda.
  const buku = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall", stok: 5 }),
  });
  pastikanSkema("ResponsBuku", buku.body);
  laporkan("3. Buat buku", `status ${buku.status}`);

  const daftar = await panggil("/api/buku?judul=clean&minStok=3", "get");
  pastikanSkema("ResponsDaftarBuku", daftar.body);
  laporkan("4. Daftar buku", `status ${daftar.status}`);

  const detail = await panggil("/api/buku/1", "get");
  pastikanSkema("ResponsBuku", detail.body);
  laporkan("5. Detail buku", `status ${detail.status}`);

  // Instruksi 3: server mengirim VALIDATION_ERROR, tetapi enum dokumen hanya
  // menerima INTERNAL. pastikanSkema akan gagal dan mencetak pesan error.
  const gagal = await panggil("/api/buku", "post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul: "", penulis: "Robert Martin" }),
  });
  pastikanSkema("ResponsError", gagal.body);
  laporkan("6. Validasi gagal", `status ${gagal.status}, skema error sesuai`);

  const contohBenar = { judul: "Clean Code", penulis: "Robert Martin", penerbit: "Prentice Hall", stok: 5 };
  const contohSalah = { judul: "", penulis: "Robert Martin" };
  const benar = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contohBenar, skemaDokumen);
  const salah = cocokSkema({ $ref: "#/components/schemas/BukuBaru" }, contohSalah, skemaDokumen);
  laporkan("7. Contoh skema benar", benar ? "true" : "false");
  laporkan("8. Contoh skema salah", salah ? "true" : "false");
};

try {
  await jalankan();
} catch (error_) {
  const pesan = error_ instanceof Error ? error_.message : "Kegagalan tidak dikenali";
  process.stderr.write(`client gagal: ${pesan}\n`);
  process.exitCode = 1;
}