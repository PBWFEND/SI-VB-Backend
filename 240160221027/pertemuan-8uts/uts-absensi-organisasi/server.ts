import "dotenv/config";
import app from "./app.js";
import { prisma } from "./client.js";

const PORT = Number(process.env.PORT) || 3008;

const server = app.listen(PORT, () => {
  console.log(`API Absensi Organisasi berjalan di http://localhost:${PORT}`);
});

async function shutdown(signal: string) {
  console.log(`\n${signal} diterima. Menutup server...`);

  server.close(async () => {
    await prisma.$disconnect();
    console.log("Server dan koneksi database berhasil ditutup.");
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
