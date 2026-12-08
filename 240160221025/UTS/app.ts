import express, { Request, Response, NextFunction } from "express";
import bukuRoutes from "./src/routes/buku.routes";

const app = express();

// 1. Global Middleware
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// 2. Health Check (Opsional tapi disarankan)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "success", message: "API berjalan" });
});

// 3. Routes
app.use("/buku", bukuRoutes);

// 4. 404 Handler (Harus di bawah route)
app.use((req: Request, res: Response) => {
  res.status(404).json({
    status: "error",
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// 5. Error Handler (Paling bawah)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("[ERROR]", err.message);
  
  // Fallback ke 500 jika tidak ada status spesifik
  const status = err.status || 500;
  res.status(status).json({
    status: "error",
    message: err.message || "Internal Server Error",
  });
});

export default app;