const BASE_URL = "http://localhost:3012";

type Menu = {
  id: number;
  nama: string;
  harga: number;
  kategori: string;
  tersedia: boolean;
};

function cekMenu(data: unknown): data is Menu {
  if (typeof data !== "object" || data === null) return false;

  const menu = data as Record<string, unknown>;

  return (
    typeof menu.id === "number" &&
    typeof menu.nama === "string" &&
    typeof menu.harga === "number" &&
    typeof menu.kategori === "string" &&
    typeof menu.tersedia === "boolean"
  );
}

async function main() {
  // Membaca dokumentasi OpenAPI
  const docsResponse = await fetch(`${BASE_URL}/openapi.json`);

  if (!docsResponse.ok) {
    throw new Error("Dokumentasi OpenAPI gagal dibaca");
  }

  const openapi = await docsResponse.json() as {
    paths?: Record<string, unknown>;
  };

  if (!openapi.paths?.["/menu"] || !openapi.paths?.["/menu/{id}"]) {
    throw new Error("Dokumentasi endpoint tidak lengkap");
  }

  console.log("Dokumentasi OpenAPI berhasil dibaca.");

  // Request pertama: daftar menu
  const listResponse = await fetch(`${BASE_URL}/menu`);

  if (listResponse.status !== 200) {
    throw new Error(`GET /menu gagal: ${listResponse.status}`);
  }

  const listData: unknown = await listResponse.json();

  if (!Array.isArray(listData) || !listData.every(cekMenu)) {
    throw new Error("Skema response daftar menu tidak valid");
  }

  console.log("Request 1 berhasil: GET /menu");
  console.log("Jumlah menu:", listData.length);

  // Request kedua: detail menu
  if (listData.length === 0) {
    console.log("Belum ada menu untuk pengujian detail.");
    return;
  }

  const menuPertama = listData[0] as Menu;

  const detailResponse = await fetch(
    `${BASE_URL}/menu/${menuPertama.id}`,
  );

  if (detailResponse.status !== 200) {
    throw new Error(`GET detail gagal: ${detailResponse.status}`);
  }

  const detailData: unknown = await detailResponse.json();

  if (!cekMenu(detailData)) {
    throw new Error("Skema response detail menu tidak valid");
  }

  console.log("Request 2 berhasil: GET detail menu");
  console.log("Nama menu:", detailData.nama);
}

main().catch((error: unknown) => {
  console.error("Client gagal:", error);
  process.exitCode = 1;
});
