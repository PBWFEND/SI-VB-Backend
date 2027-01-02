
import { Router } from "express";
import { dokumenOpenAPI } from "./openapi.ts";

const docsRoutes = Router();

// Menampilkan dokumentasi OpenAPI dalam format JSON
docsRoutes.get("/openapi.json", (_request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(dokumenOpenAPI);
});

// Menampilkan halaman dokumentasi API
docsRoutes.get("/docs", (_request, response) => {
  response.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dokumentasi API - UAS Perpustakaan</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 40px auto;
            padding: 0 20px;
            line-height: 1.6;
            color: #1f2937;
            background: #f8fafc;
          }

          h1 {
            color: #2563eb;
          }

          h2 {
            margin-top: 28px;
          }

          .endpoint {
            padding: 12px;
            margin: 10px 0;
            border: 1px solid #ddd;
            border-radius: 8px;
            background: white;
          }

          code {
            background: #eee;
            padding: 3px 6px;
            border-radius: 4px;
          }

          a {
            color: #2563eb;
          }

          .method {
            display: inline-block;
            min-width: 65px;
            font-weight: bold;
          }

          footer {
            margin-top: 35px;
            color: #64748b;
            font-size: 14px;
          }
        </style>
      </head>

      <body>
        <h1>API Sistem Informasi Perpustakaan</h1>

        <p>
          Dokumentasi REST API untuk Ujian Akhir Semester (UAS)
          Praktikum Backend Pertemuan 16.
        </p>

        <h2>Informasi API</h2>

        <div class="endpoint">
          <span class="method">GET</span> <code>/</code>
          <p>Menampilkan informasi API dan daftar endpoint buku.</p>
        </div>

        <div class="endpoint">
          <span class="method">GET</span> <code>/health</code>
          <p>Memeriksa status kesehatan aplikasi.</p>
        </div>

        <div class="endpoint">
          <span class="method">GET</span> <code>/ready</code>
          <p>Memeriksa kesiapan aplikasi dan koneksi database.</p>
        </div>

        <h2>Autentikasi</h2>

        <div class="endpoint">
          <span class="method">POST</span> <code>/auth/register</code>
          <p>Mendaftarkan pengguna baru dengan role mahasiswa.</p>
        </div>

        <div class="endpoint">
          <span class="method">POST</span> <code>/auth/login</code>
          <p>Login pengguna dan mendapatkan token JWT.</p>
        </div>

        <h2>Pengelolaan Buku</h2>

        <div class="endpoint">
          <span class="method">GET</span> <code>/api/buku</code>
          <p>Menampilkan daftar buku dengan filter opsional.</p>
        </div>

        <div class="endpoint">
          <span class="method">GET</span> <code>/api/buku/{id}</code>
          <p>Menampilkan detail buku berdasarkan ID.</p>
        </div>

        <div class="endpoint">
          <span class="method">POST</span> <code>/api/buku</code>
          <p>Menambahkan buku baru. Memerlukan autentikasi admin.</p>
        </div>

        <div class="endpoint">
          <span class="method">PATCH</span> <code>/api/buku/{id}</code>
          <p>Mengubah data buku. Memerlukan autentikasi admin.</p>
        </div>

        <div class="endpoint">
          <span class="method">DELETE</span> <code>/api/buku/{id}</code>
          <p>Menghapus buku. Memerlukan autentikasi admin.</p>
        </div>

        <h2>Dokumentasi OpenAPI</h2>

        <div class="endpoint">
          <p>
            <a href="/openapi.json">
              Lihat dokumentasi OpenAPI dalam format JSON
            </a>
          </p>
        </div>

        <footer>
          UAS Praktikum Backend - Sistem Informasi Perpustakaan
        </footer>
      </body>
    </html>
  `);
});

export { docsRoutes };
