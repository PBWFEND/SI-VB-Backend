import express, { type Request, type Response, type NextFunction } from "express";
import menuRoutes from "./src/routes/menu.routes.ts";
import authRoutes from "./src/routes/auth.routes.ts";
import protectedRoutes from "./src/routes/protected.routes.ts";
import cors from "cors";
import helmet from "helmet"; 

const app = express();

app.use(helmet()); 

app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
  }),
);

// Middleware
app.use(express.json({ limit: "10kb" }));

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
app.use((req: Request, res: Response) => {
  res.status(404).json({
    message: "Endpoint tidak ditemukan",
  });
});

// Error handler
app.use(
  (err: unknown, req: Request, res: Response, next: NextFunction) => {
    console.error("API Error:", err);

    if (res.headersSent) {
      next(err);
      return;
    }

    const status =
      typeof err === "object" &&
      err !== null &&
      "status" in err &&
      typeof err.status === "number"
        ? err.status
        : 500;

    if (status === 400) {
      res.status(400).json({
        success: false,
        message: "Format JSON tidak valid",
      });
      return;
    }

    if (status === 413) {
      res.status(413).json({
        success: false,
        message: "Ukuran request terlalu besar",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  },
);

export default app;