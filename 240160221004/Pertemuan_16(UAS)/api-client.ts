const BASE_URL = "http://localhost:3015";

async function main() {
  console.log("=== 🚀 MEMULAI CLIENT INTEGRASI ===");
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@example.com", password: "rahasia123" }),
  });
  const loginData: any = await loginRes.json();
  if (!loginRes.ok || !loginData.data?.token) {
    console.error("❌ Login Gagal", loginData);
    process.exit(1);
  }
  console.log("✅ Login Sukses. Token didapatkan.");

  const bukuRes = await fetch(`${BASE_URL}/api/buku`, {
    method: "GET",
    headers: { Authorization: `Bearer ${loginData.data.token}` },
  });
  const bukuData: any = await bukuRes.json();
  if (!bukuRes.ok || !Array.isArray(bukuData.data)) {
    console.error("❌ Gagal Ambil Buku", bukuData);
    process.exit(1);
  }
  console.log(`✅ Berhasil Ambil Buku. Total: ${bukuData.data.length}`);
  console.log("\n=== 🎉 CLIENT SELESAI ===");
}

main().catch(console.error);