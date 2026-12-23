/** Pertemuan 11 - Request ID, security header, CORS terbatas, dan rate limiting. */

import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { konfigurasi } from "../config/env.ts";
import { tooManyError } from "../errors/app-error.ts";

export const securityHeaders = helmet();

// Hanya origin di CORS_ORIGIN yang diberi izin. Request tanpa Origin (curl) tetap dilayani.
export const corsTerbatas = cors({
  origin: (origin, callback) => {
    callback(null, !origin || konfigurasi.corsOrigin.includes(origin));
  },
});

const buatPembatas = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_request, _response, next) => next(tooManyError()),
  });

export const pembatasiRequest = buatPembatas(konfigurasi.rateWindowMs, konfigurasi.rateMax);
// Lebih ketat: register dan login menjadi sasaran tebak password
export const pembatasiAuth = buatPembatas(60_000, konfigurasi.rateAuthMax);
// Lebih ketat: menambah data (Latihan Individu 1)
export const pembatasiTulis = buatPembatas(60_000, konfigurasi.rateTulisMax);
