const express = require("express");
const controller = require("../controllers/buku.controller");

const router = express.Router();

router.get("/", controller.getDaftarBuku);        // GET daftar (+query ?q=)
router.get("/:id", controller.getDetailBuku);     // GET detail (route param)
router.post("/", controller.postBuku);            // POST tambah
router.put("/:id", controller.putBuku);           // PUT ubah
router.delete("/:id", controller.deleteBuku);     // DELETE hapus

module.exports = router;