// controllers/buku.controller.js
const prisma = require('../lib/prisma');

// GET /buku (Collection)
async function getDaftarBuku(req, res, next) {
  try {
    const { q } = req.query;
    
    // Query parameter untuk pencarian (opsional)
    const where = q ? {
      OR: [
        { judul: { contains: q } },
        { penulis: { contains: q } }
      ]
    } : {};

    const data = await prisma.buku.findMany({ where });
    
    res.status(200).json({
      status: "success",
      total: data.length,
      data,
    });
  } catch (err) {
    next(err);
  }
}

// GET /buku/:id (Detail)
async function getDetailBuku(req, res, next) {
  try {
    const { id } = req.params;
    const data = await prisma.buku.findUnique({
      where: { id: Number(id) },
    });

    if (!data) {
      return res.status(404).json({ status: "error", message: "Buku tidak ditemukan" });
    }

    res.status(200).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

// POST /buku (Create dengan Validasi)
async function postBuku(req, res, next) {
  try {
    const { judul, penulis } = req.body || {};

    // Validasi input sederhana
    if (!judul || typeof judul !== 'string' || judul.trim() === '') {
      return res.status(400).json({ status: "error", message: "Field 'judul' wajib diisi dan berupa string." });
    }
    if (!penulis || typeof penulis !== 'string' || penulis.trim() === '') {
      return res.status(400).json({ status: "error", message: "Field 'penulis' wajib diisi dan berupa string." });
    }

    const data = await prisma.buku.create({
      data: { judul, penulis },
    });

    res.status(201).json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

// DELETE /buku/:id (Delete dengan Prisma)
async function deleteBuku(req, res, next) {
  try {
    const { id } = req.params;
    
    // Cek keberadaan data sebelum menghapus
    const cekBuku = await prisma.buku.findUnique({ where: { id: Number(id) } });
    if (!cekBuku) {
      return res.status(404).json({ status: "error", message: "Buku tidak ditemukan" });
    }

    await prisma.buku.delete({
      where: { id: Number(id) },
    });

    res.status(200).json({ status: "success", message: "Buku berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDaftarBuku, getDetailBuku, postBuku, deleteBuku };