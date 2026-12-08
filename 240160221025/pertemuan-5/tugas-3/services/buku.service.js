let buku = [
  { id: 1, judul: "Belajar Node.js", penulis: "Andi" },
  { id: 2, judul: "JavaScript Dasar", penulis: "Budi" },
  { id: 3, judul: "REST API", penulis: "Citra" },
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function findAll({ penulis, judul, sort } = {}) {
  await delay(50);
  let hasil = [...buku];

  if (penulis) {
    hasil = hasil.filter((b) =>
      b.penulis.toLowerCase().includes(penulis.toLowerCase())
    );
  }
  if (judul) {
    hasil = hasil.filter((b) =>
      b.judul.toLowerCase().includes(judul.toLowerCase())
    );
  }
  if (sort === "judul") {
    hasil.sort((a, b) => a.judul.localeCompare(b.judul));
  } else if (sort === "id") {
    hasil.sort((a, b) => a.id - b.id);
  }
  return hasil;
}

async function findById(id) {
  await delay(50);
  return buku.find((b) => b.id === Number(id)) ?? null;
}

async function create(data) {
  await delay(50);
  const idBaru = buku.length ? Math.max(...buku.map((b) => b.id)) + 1 : 1;
  const bukuBaru = { id: idBaru, ...data };
  buku.push(bukuBaru);
  return bukuBaru;
}

async function update(id, data) {
  await delay(50);
  const index = buku.findIndex((b) => b.id === Number(id));
  if (index === -1) return null;
  buku[index] = { id: buku[index].id, ...data };
  return buku[index];
}

async function patch(id, data) {
  await delay(50);
  const index = buku.findIndex((b) => b.id === Number(id));
  if (index === -1) return null;
  buku[index] = { ...buku[index], ...data };
  return buku[index];
}

async function remove(id) {
  await delay(50);
  const index = buku.findIndex((b) => b.id === Number(id));
  if (index === -1) return null;
  return buku.splice(index, 1)[0];
}

module.exports = { findAll, findById, create, update, patch, remove };