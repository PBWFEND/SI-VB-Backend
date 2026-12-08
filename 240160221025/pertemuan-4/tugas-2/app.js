const express = require("express");
const logger = require("./middlewares/logger");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const bukuRoutes = require("./routes/buku.routes");

const app = express();

// Middleware global
app.use(express.json()); // parsing body JSON
app.use(logger);         // logging tiap request

// Rute utama
app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Buku API aktif",
    endpoints: [
      "GET /buku",
      "GET /buku?q=keyword",
      "GET /buku/:id",
      "POST /buku",
      "PUT /buku/:id",
      "DELETE /buku/:id",
    ],
  });
});

// Resource
app.use("/buku", bukuRoutes);

// Handler 404 & Error
app.use(notFound);
app.use(errorHandler);

module.exports = app;