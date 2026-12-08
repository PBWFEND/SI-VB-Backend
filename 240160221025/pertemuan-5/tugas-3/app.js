const express = require("express");
const bukuRoutes = require("./routes/buku.routes");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ success: true, message: "RESTful API Manajemen Buku", version: "1.0.0" });
});

app.use("/api/buku", bukuRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;