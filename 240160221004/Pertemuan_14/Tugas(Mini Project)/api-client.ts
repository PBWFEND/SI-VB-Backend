const BASE_URL = "http://localhost:3008";

interface ErrorResponse {
  status: string;
  message: string;
  requestId: string;
}

interface LoginResponse {
  message: string;
  data: {
    token: string;
    user: { id: number; nama: string; email: string; role: string };
  };
}

interface BukuResponse {
  data: Array<{ id: number; judul: string; penulis: string; tahun: number; stok: number }>;
}

function isErrorResponse(data: any): data is ErrorResponse {
  return (
    data &&
    data.status === "error" &&
    typeof data.message === "string" &&
    typeof data.requestId === "string"
  );
}

async function main() {
  console.log("=== 🚀 MEMULAI CLIENT INTEGRASI ===");

  // REQUEST 1: LOGIN
  console.log("\n1. Mengirim Request Login...");
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@example.com", password: "rahasia123" }),
  });

  const loginData: any = await loginRes.json();

  if (!loginRes.ok) {
    if (isErrorResponse(loginData)) {
      console.error(`❌ Gagal Login. Status: ${loginRes.status}, Error: ${loginData.message}, ReqID: ${loginData.requestId}`);
    }
    process.exit(1);
  }

  const typedLoginData = loginData as LoginResponse;
  if (!typedLoginData.data || !typedLoginData.data.token) {
    console.error("❌ Skema Response tidak sesuai OpenAPI!");
    process.exit(1);
  }
  
  console.log("✅ Login Sukses. Token didapatkan.");
  const token = typedLoginData.data.token;

  // REQUEST 2: GET DAFTAR BUKU
  console.log("\n2. Mengirim Request Ambil Daftar Buku...");
  const bukuRes = await fetch(`${BASE_URL}/buku`, {
    method: "GET",
    headers: { "Authorization": `Bearer ${token}` },
  });

  const bukuData: any = await bukuRes.json();

  if (!bukuRes.ok) {
    if (isErrorResponse(bukuData)) {
      console.error(`❌ Gagal Ambil Buku. Status: ${bukuRes.status}, Error: ${bukuData.message}, ReqID: ${bukuData.requestId}`);
    }
    process.exit(1);
  }

  const typedBukuData = bukuData as BukuResponse;
  if (!Array.isArray(typedBukuData.data)) {
    console.error("❌ Skema Response tidak sesuai OpenAPI!");
    process.exit(1);
  }

  console.log("✅ Berhasil Ambil Buku. Data siap digunakan.");
  console.log(`Total Buku: ${typedBukuData.data.length}`);
  typedBukuData.data.forEach((b) => {
    console.log(`- [ID:${b.id}] ${b.judul} (Stok: ${b.stok})`);
  });

  console.log("\n=== 🎉 CLIENT SELESAI ===");
}

main().catch((err) => console.error("Fatal Error:", err));