/**
 * UTS Mini Project - REST API Peralatan Laboratorium dengan authentication (Pertemuan 9).
 * Susunan lapisan: app.ts -> routes -> controller -> service -> client.ts (Prisma)
 * app.ts hanya menyusun middleware, router, handler 404, dan error handler.
 */

import express, { type Request, type Response } from "express";
import { prisma } from "./client.ts";
import { susunKesiapan } from "./src/health/kesiapan.ts";
import { peralatanRoutes } from "./src/routes/peralatan.routes.ts";
import { authRoutes } from "./src/routes/auth.routes.ts";
import { corsTerbatas, pembatasiRequest, securityHeaders } from "./src/middleware/security.middleware.ts";
import { beriRequestId, catatAkses } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { errorHandler } from "./src/errors/error-handler.ts";
import { docsRoutes } from "./src/routes/docs.routes.ts";

const app = express();
app.disable("x-powered-by");

// Pertemuan 11: dipasang paling awal agar respons 404, 429, dan 500 ikut terlindungi
app.use(beriRequestId);
app.use(catatAkses);
app.use(securityHeaders);
app.use(corsTerbatas);

// Parser JSON harus didaftarkan SEBELUM route yang membaca request.body
app.use(pembatasiRequest);
app.use(express.json({ limit: "100kb" }));

app.get("/", (_request: Request, response: Response) => {
  response.status(200).json({
    success: true,
    message: "UTS Mini Project - API Peralatan Laboratorium",
    data: {
      resource: "peralatan",
      endpoints: [
        "GET /health",
        "GET /ready",
        "POST /auth/register",
        "POST /auth/login",
        "GET /auth/me",
        "GET /peralatan",
        "GET /peralatan/:id",
        "POST /peralatan",
        "PATCH /peralatan/:id",
        "DELETE /peralatan/:id",
      ],
    },
  });
});

// Health check: dipakai untuk memastikan server hidup
app.get("/health", (_request: Request, response: Response) => {
  response.status(200).json({ success: true, message: "API berjalan", data: { status: "up" }, requestId: response.locals.requestId });
});

// Pertemuan 15: readiness memeriksa database, liveness di atas tidak
app.get("/ready", async (_request: Request, response: Response) => {
  const kesiapan = await susunKesiapan(() => prisma.peralatan.count());
  const siap = kesiapan.status === "siap";
  response.status(siap ? 200 : 503).json({ success: siap, message: siap ? "Siap menerima trafik" : "Belum siap", data: kesiapan, requestId: response.locals.requestId });
});

// Authentication dan resource peralatan masing-masing punya router sendiri
app.use("/auth", authRoutes);
app.use("/peralatan", peralatanRoutes);
app.use(docsRoutes);

// 404 dan error handler terpusat berada paling akhir
app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app, prisma };