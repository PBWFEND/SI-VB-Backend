const service = require("../services/buku.service");

async function listBuku(req, res, next) {
  try {
    const { penulis, judul, sort } = req.query;
    const data = await service.findAll({ penulis, judul, sort });
    res.status(200).json({
      success: true,
      message: "Daftar buku berhasil diambil",
      data,
      meta: { total: data.length, filter: { penulis: penulis ?? null, judul: judul ?? null, sort: sort ?? null } },
    });
  } catch (err) {
    next(err);
  }
}

async function detailBuku(req, res, next) {
  try {
    const buku = await service.findById(req.params.id);
    if (!buku) {
      return res.status(404).json({
        success: false,
        message: `Buku dengan id ${req.params.id} tidak ditemukan`,
      });
    }
    res.status(200).json({
      success: true,
      message: "Detail buku berhasil diambil",
      data: buku,
    });
  } catch (err) {
    next(err);
  }
}

async function createBuku(req, res, next) {
  try {
    const { judul, penulis } = req.body;
    const bukuBaru = await service.create({ judul: judul.trim(), penulis: penulis.trim() });
    res.status(201).json({
      success: true,
      message: "Buku berhasil ditambahkan",
      data: bukuBaru,
    });
  } catch (err) {
    next(err);
  }
}

async function updateBuku(req, res, next) {
  try {
    const { judul, penulis } = req.body;
    const bukuDiubah = await service.update(req.params.id, {
      judul: judul.trim(),
      penulis: penulis.trim(),
    });
    if (!bukuDiubah) {
      return res.status(404).json({
        success: false,
        message: `Buku dengan id ${req.params.id} tidak ditemukan`,
      });
    }
    res.status(200).json({
      success: true,
      message: "Buku berhasil diperbarui (full update)",
      data: bukuDiubah,
    });
  } catch (err) {
    next(err);
  }
}

async function patchBuku(req, res, next) {
  try {
    const patchData = {};
    if (req.body.judul !== undefined) patchData.judul = req.body.judul.trim();
    if (req.body.penulis !== undefined) patchData.penulis = req.body.penulis.trim();

    const bukuDiubah = await service.patch(req.params.id, patchData);
    if (!bukuDiubah) {
      return res.status(404).json({
        success: false,
        message: `Buku dengan id ${req.params.id} tidak ditemukan`,
      });
    }
    res.status(200).json({
      success: true,
      message: "Buku berhasil diperbarui (partial update)",
      data: bukuDiubah,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteBuku(req, res, next) {
  try {
    const bukuDihapus = await service.remove(req.params.id);
    if (!bukuDihapus) {
      return res.status(404).json({
        success: false,
        message: `Buku dengan id ${req.params.id} tidak ditemukan`,
      });
    }
    // 204 No Content — tanpa body
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listBuku, detailBuku, createBuku, updateBuku, patchBuku, deleteBuku };