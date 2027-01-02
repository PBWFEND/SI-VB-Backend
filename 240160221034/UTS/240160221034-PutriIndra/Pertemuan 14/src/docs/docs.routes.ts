import { Router } from "express";
import { dokumenOpenAPI } from "./openapi.ts";

const docsRoutes = Router();

// Menampilkan dokumentasi OpenAPI dalam format JSON
docsRoutes.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");

  response.status(200).json(dokumenOpenAPI);
});

// Menampilkan halaman dokumentasi sederhana
docsRoutes.get("/docs", (_request, response) => {
  response.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dokumentasi API Perpustakaan</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 0 20px;
            line-height: 1.6;
          }

          h1 {
            color: #2563eb;
          }

          .endpoint {
            padding: 12px;
            margin: 10px 0;
            border: 1px solid #ddd;
            border-radius: 8px;
          }

          code {
            background: #eee;
            padding: 3px 6px;
            border-radius: 4px;
          }

          a {
            color: #2563eb;
          }
        </style>
      </head>

      <body>
        <h1>API Sistem Perpustakaan</h1>

        <p>
          Dokumentasi REST API Praktikum Backend Pertemuan 14.
        </p>

        <h2>Daftar Endpoint</h2>

        <div class="endpoint">
          <strong>GET</strong> <code>/api/buku</code>
          <p>Menampilkan daftar buku.</p>
        </div>

        <div class="endpoint">
          <strong>GET</strong> <code>/api/buku/{id}</code>
          <p>Menampilkan detail buku.</p>
        </div>

        <div class="endpoint">
          <strong>POST</strong> <code>/api/buku</code>
          <p>Menambahkan buku baru.</p>
        </div>

        <div class="endpoint">
          <strong>PATCH</strong> <code>/api/buku/{id}</code>
          <p>Mengubah data buku.</p>
        </div>

        <div class="endpoint">
          <strong>DELETE</strong> <code>/api/buku/{id}</code>
          <p>Menghapus buku.</p>
        </div>

        <h2>OpenAPI JSON</h2>

        <p>
          <a href="/openapi.json">Lihat dokumentasi OpenAPI JSON</a>
        </p>
      </body>
    </html>
  `);
});

export { docsRoutes };