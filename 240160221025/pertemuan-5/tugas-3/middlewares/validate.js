const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

function validateCreate(req, res, next) {
  const { judul, penulis } = req.body ?? {};
  const errors = [];

  if (!isNonEmptyString(judul)) errors.push("judul wajib diisi (string non-kosong)");
  if (!isNonEmptyString(penulis)) errors.push("penulis wajib diisi (string non-kosong)");

  if (errors.length) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors,
    });
  }
  next();
}

function validateUpdate(req, res, next) {
  const { judul, penulis } = req.body ?? {};
  const errors = [];

  if (!isNonEmptyString(judul)) errors.push("judul wajib diisi (string non-kosong)");
  if (!isNonEmptyString(penulis)) errors.push("penulis wajib diisi (string non-kosong)");

  if (errors.length) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors,
    });
  }
  next();
}

function validatePatch(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  if (body.judul !== undefined && !isNonEmptyString(body.judul)) {
    errors.push("judul harus string non-kosong");
  }
  if (body.penulis !== undefined && !isNonEmptyString(body.penulis)) {
    errors.push("penulis harus string non-kosong");
  }
  if (Object.keys(body).length === 0) {
    errors.push("body tidak boleh kosong untuk PATCH");
  }

  if (errors.length) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors,
    });
  }
  next();
}

function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Validasi gagal",
      errors: ["id harus berupa bilangan bulat positif"],
    });
  }
  req.params.id = id;
  next();
}

module.exports = { validateCreate, validateUpdate, validatePatch, validateId };