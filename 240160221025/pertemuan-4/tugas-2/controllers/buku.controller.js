const service = require("../services/buku.service");

function buatError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function getDaftarBuku(req, res, next) {
  try {
    const { q } = req.query;
    const data = await service.findAll({ q });
    res.status(200).json({
      status: "success",
      total: data.length,
      query: q || null,
      data,
    });
  } catch (err) {
    next(err);
  }
}

async function getDetailBuku(req, res, next) {
  try {
    const { id } = req.params;
    const data = await service.findById(id);
    if (!data) throw buatError("Buku tidak ditemukan", 404);
    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

async function postBuku(req, res, next) {
  try {
    const { judul, penulis } = req.body || {};
    if (!judul || !penulis) {
      throw buatError("Field 'judul' dan 'penulis' wajib diisi", 400);
    }
    const data = await service.create({ judul, penulis });
    res.status(201).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

async function putBuku(req, res, next) {
  try {
    const { id } = req.params;
    const { judul, penulis } = req.body || {};
    if (!judul && !penulis) {
      throw buatError("Minimal kirim 'judul' atau 'penulis'", 400);
    }
    const data = await service.update(id, { judul, penulis });
    if (!data) throw buatError("Buku tidak ditemukan", 404);
    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

async function deleteBuku(req, res, next) {
  try {
    const { id } = req.params;
    const data = await service.remove(id);
    if (!data) throw buatError("Buku tidak ditemukan", 404);
    res.status(200).json({
      status: "success",
      message: "Buku berhasil dihapus",
      data,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDaftarBuku,
  getDetailBuku,
  postBuku,
  putBuku,
  deleteBuku,
};