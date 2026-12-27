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

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ready", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "not ready", database: "disconnected" });
  }
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDoc));
app.use("/auth", authRoutes);
app.use("/buku", bukuRoutes);
app.use("/pinjaman", pinjamanRoutes);

app.use((req, res, next) => {
  next(new AppError(`Endpoint ${req.originalUrl} tidak ditemukan`, 404));
});
app.use(globalErrorHandler);

export default app;