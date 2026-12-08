const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/buku.controller");
const {
  validateCreate,
  validateUpdate,
  validatePatch,
  validateId,
} = require("../middlewares/validate");

router.get("/", ctrl.listBuku);
router.get("/:id", validateId, ctrl.detailBuku);
router.post("/", validateCreate, ctrl.createBuku);
router.put("/:id", validateId, validateUpdate, ctrl.updateBuku);
router.patch("/:id", validateId, validatePatch, ctrl.patchBuku);
router.delete("/:id", validateId, ctrl.deleteBuku);

module.exports = router;