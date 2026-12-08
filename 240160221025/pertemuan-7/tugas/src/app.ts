import express from "express";
import { logger } from "./middlewares/logger";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";
import bukuRoutes from "./routes/buku.routes";

const app = express();

app.use(express.json());
app.use(logger);

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "Buku API (layered + Prisma) aktif",
    endpoints: [
      "GET    /buku",
      "GET    /buku?q=keyword",
      "GET    /buku/:id",
      "POST   /buku",
      "PATCH  /buku/:id",
      "DELETE /buku/:id",
    ],
  });
});

app.use("/buku", bukuRoutes);

// 404 & error handler harus paling bawah
app.use(notFound);
app.use(errorHandler);

export default app;