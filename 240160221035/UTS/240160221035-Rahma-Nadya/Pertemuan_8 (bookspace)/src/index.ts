
import "dotenv/config";
import express from "express";
import bukuRoutes from "./routes/buku.routes";
import authRoutes from "./routes/auth.routes";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API BookSpace berjalan!" });
});

app.use("/api/buku", bukuRoutes);
app.use("/api/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
