
import helmet from "helmet";
import cors, { type CorsOptions } from "cors";
import { env } from "../config/env.ts";

// Security headers menggunakan Helmet
export const helmetMiddleware = helmet();

// Daftar origin yang diizinkan dari konfigurasi environment
const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || env.CORS_ORIGIN.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
};

export const corsMiddleware = cors(corsOptions);
