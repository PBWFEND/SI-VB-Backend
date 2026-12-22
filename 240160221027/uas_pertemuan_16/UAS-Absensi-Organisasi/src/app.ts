import express from "express";
import cors from "cors";
import helmet from "helmet";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";
import absensiRoutes from "./modules/absensi/absensi.routes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "API Absensi Organisasi berjalan", status: "OK" });
});

app.use("/auth", authRoutes);
app.use("/absensi", absensiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
