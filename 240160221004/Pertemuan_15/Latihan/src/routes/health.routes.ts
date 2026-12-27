import { Router } from "express";
import { ambilKonfigurasi } from "../config/env.ts";
import { susunKesiapan } from "../health/kesiapan.ts";
import type { RequestBerId } from "../middleware/request-context.middleware.ts";

const healthRoutes = Router();
const mulaiPada = Date.now();
const bacaKonfigurasi = () => ambilKonfigurasi();

healthRoutes.get("/health", (request, response) => {
  const konfigurasi = bacaKonfigurasi();
  response.status(200).json({
    success: true,
    data: {
      status: "up",
      versi: konfigurasi.versi,
      lingkungan: konfigurasi.lingkungan,
      uptimeDetik: Math.floor(process.uptime()),
    },
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

healthRoutes.get("/ready", (request, response) => {
  const kesiapan = susunKesiapan(bacaKonfigurasi(), mulaiPada);
  response.status(kesiapan.status === "siap" ? 200 : 503).json({
    success: kesiapan.status === "siap",
    data: kesiapan,
    requestId: (request as RequestBerId).requestId ?? "-",
  });
});

export { healthRoutes };