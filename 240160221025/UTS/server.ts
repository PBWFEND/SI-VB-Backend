import app from "./app";
import { prisma } from "./client";

const PORT = process.env.PORT || 3008;

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log("✅ Terhubung ke database SQLite (Prisma)");

    const server = app.listen(PORT, () => {
      console.log(`🚀 API berjalan di http://localhost:${PORT}`);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      console.log("\n⏹️  Mematikan server...");
      await prisma.$disconnect();
      server.close(() => {
        console.log("✅ Koneksi database ditutup. Server berhenti.");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("❌ Gagal menjalankan server:", error);
    process.exit(1);
  }
}

bootstrap();