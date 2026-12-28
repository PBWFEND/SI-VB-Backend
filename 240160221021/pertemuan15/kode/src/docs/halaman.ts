// Halaman /docs dibentuk dari dokumen yang sama, tanpa script dan tanpa paket tambahan
import { dokumenOpenAPI } from "./openapi.ts";

// Teks dari dokumen tidak boleh terbaca sebagai HTML
const amankan = (nilai: unknown) =>
  String(nilai).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

const contohBody = (requestBody: any) => {
  const nama = requestBody?.content["application/json"].schema.$ref.split("/").pop();
  if (!nama) return "";
  return `<p>Body (${amankan(nama)}):</p><pre>${amankan(JSON.stringify(dokumenOpenAPI.components.schemas[nama].example, null, 2))}</pre>`;
};

export const halamanDokumentasi = () => {
  const bagian = Object.entries(dokumenOpenAPI.paths).flatMap(([path, operasi]) =>
    Object.entries(operasi).map(([method, o]) => {
      const parameter = (o.parameters ?? [])
        .map((p) => `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}): ${amankan(p.description)}</li>`)
        .join("");
      const status = Object.entries(o.responses)
        .map(([kode, r]) => `<li><b>${amankan(kode)}</b> ${amankan(r.description)}</li>`)
        .join("");
      return `<section><h2>${method.toUpperCase()} ${amankan(path)}</h2><p>${amankan(o.summary)}${o.security ? " (perlu Bearer token)" : ""}</p>` +
        `${parameter && `<ul>${parameter}</ul>`}${contohBody(o.requestBody)}<ul>${status}</ul></section>`;
    }));
  const { title, version, description } = dokumenOpenAPI.info;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${amankan(title)}</title>` +
    `<style>body{font-family:sans-serif;max-width:800px;margin:24px auto;padding:0 16px}section{border-top:1px solid #ccc}pre{background:#f4f4f4;padding:8px}</style></head>` +
    `<body><h1>${amankan(title)} ${amankan(version)}</h1><p>${amankan(description)} Dokumen mentah: <a href="/openapi.json">/openapi.json</a></p>${bagian.join("")}</body></html>`;
};
