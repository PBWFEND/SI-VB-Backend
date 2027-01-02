import express, { type Request, type Response } from "express";
export { prisma } from "./client.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import {
  helmetMiddleware,
  corsMiddleware,
  apiLimiter,
  requestIdMiddleware,
} from "./src/middleware/security.middleware.ts";

const app = express();

app.disable("x-powered-by");

// Middleware keamanan
app.use(helmetMiddleware);
app.use(requestIdMiddleware);
app.use(corsMiddleware);

// Membatasi ukuran body JSON maksimal 100 KB
app.use(express.json({ limit: "100kb" }));

// Membatasi jumlah request
app.use(apiLimiter);

// Middleware logger sederhana: mencatat setiap request untuk pelacakan
// cepat tanpa harus membuka log Prisma.
app.use((request: Request, response: Response, next: () => void) => {
  const requestId = response.getHeader("X-Request-Id");

  console.log(
    `[${new Date().toISOString()}] [${requestId}] ${request.method} ${request.originalUrl}`
  );

  next();
});

// Endpoint informasi — menampilkan daftar resource dan status API.
app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "UTS Mini Project — Pertemuan 8",
    data: {
      resource: "buku",
      endpoints: [
        "GET /buku",
        "GET /buku/:id",
        "POST /buku",
        "PATCH /buku/:id",
        "DELETE /buku/:id",
      ],
    },
  });
});

// Endpoint health check — dipakai monitoring dan load balancer.
app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({ success: true, message: "API berjalan", data: { status: "up" } });
});

// Seluruh endpoint resource buku disusun pada satu router.
// Dengan cara ini, bila path bergeser (mis. /api/buku), hanya baris ini
// yang perlu diubah — route dan handler tidak terpengaruh.
app.use("/api/buku", bukuRoutes);
app.use("/buku", bukuRoutes);

// Middleware 404: menangkap request yang tidak cocok dengan route apa pun.
// Ditempatkan setelah semua route agar tidak menelan endpoint yang valid.
app.use((_request: Request, response: Response) => {
  response.status(404).json({ success: false, message: "Endpoint tidak ditemukan" });
});

// Middleware error handler: menangkap error yang lolos dari route
// (mis. error Prisma saat database tidak tersedia). Harus punya
// empat parameter agar Express mengenali sebagai middleware error.
app.use((error: unknown, _request: Request, response: Response, _next: () => void) => {
  const detailError = error as {
    message?: string;
    status?: number;
    type?: string;
  };

  // JSON yang dikirim tidak valid
  if (detailError.type === "entity.parse.failed") {
    return response.status(400).json({
      success: false,
      message: "Format JSON tidak valid",
    });
  }

  // Ukuran body melebihi batas 100 KB
  if (detailError.type === "entity.too.large") {
    return response.status(413).json({
      success: false,
      message: "Ukuran body terlalu besar",
    });
  }

  // Detail hanya dicatat di server, tidak dikirim ke pengguna
  console.error("Kesalahan aplikasi:", detailError.message);

  return response.status(500).json({
    success: false,
    message: "Terjadi kesalahan pada server",
  });
});

export { app };