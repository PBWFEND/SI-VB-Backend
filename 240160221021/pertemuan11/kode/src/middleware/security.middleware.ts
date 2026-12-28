/** Pertemuan 11 - Request ID, security header, CORS terbatas, dan rate limiting. */

import "dotenv/config";
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

const bacaAngka = (nama: string, cadangan: number) => {
  const angka = Number(process.env[nama]);
  return Number.isFinite(angka) && angka > 0 ? angka : cadangan;
};

export const beriRequestId = (_request: Request, response: Response, next: NextFunction) => {
  response.locals.requestId = randomUUID();
  response.setHeader("X-Request-Id", response.locals.requestId);
  next();
};

export const securityHeaders = helmet();

// Hanya origin di CORS_ORIGIN yang diberi izin. Request tanpa Origin (curl) tetap dilayani.
export const corsTerbatas = cors({
  origin: (origin, callback) => {
    const daftarIzin = (process.env.CORS_ORIGIN ?? "").split(",").map((item) => item.trim());
    callback(null, !origin || daftarIzin.includes(origin));
  },
});

const buatPembatas = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Terlalu banyak permintaan, coba lagi nanti" },
  });

export const pembatasiRequest = buatPembatas(
  bacaAngka("RATE_LIMIT_WINDOW_MS", 15_000),
  bacaAngka("RATE_LIMIT_MAX", 20),
);
// Lebih ketat: register dan login menjadi sasaran tebak password
export const pembatasiAuth = buatPembatas(60_000, bacaAngka("RATE_LIMIT_AUTH_MAX", 5));
// Lebih ketat: menambah data (Latihan Individu 1)
export const pembatasiTulis = buatPembatas(60_000, bacaAngka("RATE_LIMIT_TULIS_MAX", 5));
