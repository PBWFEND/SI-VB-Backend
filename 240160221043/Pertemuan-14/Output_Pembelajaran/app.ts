import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import helmet from "helmet";

import menuRoutes from "./src/routes/menu.routes.ts";
import authRoutes from "./src/routes/auth.routes.ts";
import protectedRoutes from "./src/routes/protected.routes.ts";

import { AppError, notFound } from "./src/errors/app-error.ts";
import { logger } from "./src/logger/logger.ts";
import { requestLogger } from "./src/middleware/request.middleware.ts";
import { dokumentasiOpenAPI } from "./src/docs/openapi.ts";
import { halamanDokumentasi } from "./src/docs/halaman.ts";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://unpkg.com", "'unsafe-inline'"],
        styleSrc: ["'self'", "https://unpkg.com", "'unsafe-inline'"],
        connectSrc: ["'self'", "https://unpkg.com"],
      },
    },
  }),
);

app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
  }),
);

// Request ID dan Request Duration
app.use(requestLogger);

app.use(express.json({ limit: "10kb" }));

// Dokumentasi OpenAPI
app.get("/openapi.json", (req: Request, res: Response) => {
  res.json(dokumentasiOpenAPI);
});

app.get("/docs", (req: Request, res: Response) => {
  res.type("html").send(halamanDokumentasi);
});

// Route Auth
app.use("/auth", authRoutes);

// Route Protected
app.use("/protected", protectedRoutes);

// Route utama
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    message: "Selamat datang di Warung Awaa",
    status: "success",
  });
});

// Route Menu
app.use("/menu", menuRoutes);

// Middleware 404
app.use((req: Request, res: Response, next: NextFunction) => {
  next(notFound("Endpoint tidak ditemukan"));
});

// Centralized Error Handler
app.use(
  (err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    let appError: AppError;

    // AppError
    if (err instanceof AppError) {
      appError = err;
    } else {
      // Pemetaan error Prisma
      const prismaCode =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        typeof err.code === "string"
          ? err.code
          : undefined;

      switch (prismaCode) {
        case "P2002":
          appError = new AppError(
            409,
            "CONFLICT",
            "Data sudah tersedia atau duplikat",
          );
          break;

        case "P2025":
          appError = notFound("Data yang diminta tidak ditemukan");
          break;

        case "P2003":
          appError = new AppError(
            400,
            "BAD_REQUEST",
            "Relasi data tidak valid",
          );
          break;

        default: {
          const status =
            typeof err === "object" &&
            err !== null &&
            "status" in err &&
            typeof err.status === "number"
              ? err.status
              : undefined;

          if (status === 400) {
            appError = new AppError(
              400,
              "BAD_REQUEST",
              "Format JSON tidak valid",
            );
          } else if (status === 413) {
            appError = new AppError(
              413,
              "PAYLOAD_TOO_LARGE",
              "Ukuran request terlalu besar",
            );
          } else {
            appError = new AppError(
              500,
              "INTERNAL_SERVER_ERROR",
              "Terjadi kesalahan pada server",
              undefined,
              false,
            );
          }
        }
      }
    }

    // Structured logging
    logger.error("API Error", {
      requestId: res.getHeader("X-Request-Id"),
      code: appError.code,
      statusCode: appError.statusCode,
      message: appError.message,
      path: req.originalUrl,
      method: req.method,
    });

    res.status(appError.statusCode).json({
    success: false,
    code: appError.code,
    message: appError.message,
    requestId: res.getHeader("X-Request-Id"),
    ...(appError.details !== undefined && {
    details: appError.details,
    }),
   });
  },
);

export default app;
