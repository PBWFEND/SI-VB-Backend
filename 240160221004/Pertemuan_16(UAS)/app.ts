import express from "express";
import authRoutes from "./src/routes/auth.routes";
import bukuRoutes from "./src/routes/buku.routes";
import pinjamanRoutes from "./src/routes/pinjaman.routes";
import { requestTracker } from "./src/middlewares/request.middleware";
import { globalErrorHandler } from "./src/middlewares/error.middleware";
import { AppError } from "./src/errors/AppError";
import swaggerUi from "swagger-ui-express";
import openapiDoc from "./src/docs/openapi.json";
import { prisma } from "./client";

const app = express();

app.use(requestTracker);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "OK" });
});

app.get("/ready", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ success: true, data: { database: "connected" } });
  } catch (error) {
    res.status(503).json({
      success: false,
      code: "NOT_READY",
      message: "Database tidak tersedia",
      requestId: (req as any).requestId,
    });
  }
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDoc));

app.use("/api/auth", authRoutes);
app.use("/api/buku", bukuRoutes);
app.use("/api/pinjaman", pinjamanRoutes);

app.use((req, _res, next) => {
  next(new AppError("Endpoint tidak ditemukan", 404, "NOT_FOUND"));
});

app.use(globalErrorHandler);

export default app;