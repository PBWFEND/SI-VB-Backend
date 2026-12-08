// routes/buku.routes.js
const express = require("express");
const controller = require("../controllers/buku.controller");
const router = express.Router();

router.get("/", controller.getDaftarBuku);
router.get("/:id", controller.getDetailBuku);
router.post("/", controller.postBuku);
router.delete("/:id", controller.deleteBuku);

module.exports = router;