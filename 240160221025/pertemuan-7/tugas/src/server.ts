import app from "./app";
import { prisma } from "./lib/prisma";

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  try {
    await prisma.$connect();
    console.log("✅ Terhubung ke database (Prisma)");

    app.listen(PORT, () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Gagal menjalankan server:", err);
    process.exit(1);
  }
}

main();