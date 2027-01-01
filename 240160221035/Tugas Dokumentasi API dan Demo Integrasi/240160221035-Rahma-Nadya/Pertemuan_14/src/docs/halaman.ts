import type { DokumenOpenAPI } from "./openapi";

const amankan = (teks: string): string =>
  teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const daftarEndpoint = Object.entries(dokumen.paths)
    .flatMap(([path, methods]) =>
      Object.entries(methods).map(([method, op]) => {
        const statusList = Object.keys(op.responses).join(", ");
        return `<li><strong>${amankan(method.toUpperCase())}</strong> <code>${amankan(path)}</code> — ${amankan(op.summary)} <em>(status: ${amankan(statusList)})</em></li>`;
      }),
    )
    .join("\n");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${amankan(dokumen.info.title)} — Docs</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 820px; margin: 2rem auto; padding: 0 1rem; }
    code { background: #f3f4f6; padding: 0.15rem 0.35rem; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>${amankan(dokumen.info.title)}</h1>
  <p>Versi: <code>${amankan(dokumen.info.version)}</code> | Spec: <a href="/openapi.json">/openapi.json</a></p>
  <p>${amankan(dokumen.info.description)}</p>
  <h2>Daftar Endpoint</h2>
  <ul>${daftarEndpoint}</ul>
</body>
</html>`;
};
