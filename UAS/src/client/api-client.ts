
const BASE_URL = "http://localhost:3014";

type Buku = {
  id: number;
  judul: string;
  penulis: string;
  tahun: number;
  stok: number;
};

function validasiBuku(data: any): data is Buku {
  return (
    typeof data.id === "number" &&
    typeof data.judul === "string" &&
    typeof data.penulis === "string" &&
    typeof data.tahun === "number" &&
    typeof data.stok === "number"
  );
}

async function jalankanClient() {
  console.log("=== API CLIENT PERTEMUAN 14 ===");

  // 1. Mengambil dokumentasi OpenAPI
  const docsResponse = await fetch(`${BASE_URL}/openapi.json`);
  const dokumentasi = await docsResponse.json();

  if (
    !docsResponse.ok ||
    dokumentasi.openapi !== "3.1.0" ||
    !dokumentasi.paths["/api/buku"]
  ) {
    throw new Error("Dokumentasi OpenAPI tidak valid");
  }

  console.log("Dokumentasi OpenAPI berhasil dibaca.");

  // 2. Mengirim request POST untuk menambahkan buku
  const bukuBaru = {
    judul: `Buku Client ${Date.now()}`,
    penulis: "Pengujian API Client",
    tahun: 2026,
    stok: 10,
  };

  const postResponse = await fetch(`${BASE_URL}/api/buku`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bukuBaru),
  });

  const hasilPost = await postResponse.json();

  if (
    postResponse.status !== 201 ||
    hasilPost.success !== true ||
    !validasiBuku(hasilPost.data)
  ) {
    throw new Error("Validasi POST buku gagal");
  }

  console.log("POST berhasil: data buku valid.");
  console.log("ID buku:", hasilPost.data.id);

  // 3. Mengambil detail buku dengan request GET
  const getResponse = await fetch(
    `${BASE_URL}/api/buku/${hasilPost.data.id}`
  );

  const hasilGet = await getResponse.json();

  if (
    getResponse.status !== 200 ||
    hasilGet.success !== true ||
    !validasiBuku(hasilGet.data)
  ) {
    throw new Error("Validasi GET detail buku gagal");
  }

  console.log("GET berhasil: detail buku valid.");
  console.log("Judul buku:", hasilGet.data.judul);

  console.log("=== SEMUA PENGUJIAN CLIENT BERHASIL ===");
}

jalankanClient().catch((error) => {
  console.error("API Client gagal:", error.message);
  process.exitCode = 1;
});
