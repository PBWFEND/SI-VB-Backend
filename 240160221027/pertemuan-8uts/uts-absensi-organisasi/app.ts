import express, { type NextFunction, type Request, type Response } from "express";
import absensiRoutes from "./src/routes/absensi.routes.js";

const app = express();

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API Absensi Organisasi berjalan",
    timestamp: new Date().toISOString()
  });
});

app.use("/absensi", absensiRoutes);

// Middleware 404: dijalankan jika tidak ada route yang cocok.
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Endpoint tidak ditemukan"
  });
});

// Error handler terpusat.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  const error = err as { status?: number; message?: string };
  const status = typeof error.status === "number" ? error.status : 500;

  res.status(status).json({
    success: false,
    message: status >= 500 ? "Terjadi kesalahan pada server" : (error.message ?? "Request gagal")
  });
});

export default app;
