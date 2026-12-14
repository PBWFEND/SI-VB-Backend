import express from "express";
import { errorHandler } from "./src/errors/error-handler.ts";
import { beriRequestId } from "./src/middleware/request-context.middleware.ts";
import { tanganiTidakDitemukan } from "./src/middleware/not-found.middleware.ts";
import { bukuRoutes } from "./src/routes/buku.routes.ts";
import { healthRoutes } from "./src/routes/health.routes.ts";

const app = express();
app.disable("x-powered-by");
app.use(beriRequestId);
app.use(express.json({ limit: "100kb" }));
app.use(healthRoutes);
app.use("/api/buku", bukuRoutes);
app.use(tanganiTidakDitemukan);
app.use(errorHandler);

export { app };