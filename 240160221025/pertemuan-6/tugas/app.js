require("dotenv").config();
const express = require("express");
const logger = require("./middlewares/logger");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const bukuRoutes = require("./routes/buku.routes");

const app = express();

// Middleware
app.use(express.json());
app.use(logger);

// Root Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Buku API (Prisma) aktif",
  });
});

// Routes
app.use("/buku", bukuRoutes);

// 404 & Error Handler
app.use(notFound);
app.use(errorHandler);

// ⚠️ PASTIKAN BARIS INI ADA DI PALING BAWAH
module.exports = app; 