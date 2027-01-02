
import { existsSync } from "node:fs";
import { env } from "../src/config/env.ts";
import { logger } from "../src/logger/logger.ts";

// Menyimpan daftar pemeriksaan
const pemeriksaan: string[] = [];

// Memeriksa versi Node.js minimal 22.12
const versiNode = process.versions.node;
const [major, minor] = versiNode.split(".").map(Number);

if (major < 22 || (major === 22 && minor < 12)) {
  pemeriksaan.push("Node.js minimal versi 22.12 diperlukan");
}

// Memeriksa konfigurasi environment
if (!env.PORT || !env.DATABASE_URL) {
  pemeriksaan.push("Konfigurasi environment belum lengkap");
}

// Memeriksa hasil build
if (!existsSync("dist/server.js")) {
  pemeriksaan.push("File dist/server.js belum tersedia. Jalankan npm run build");
}

// Menampilkan hasil pemeriksaan
if (pemeriksaan.length > 0) {
  logger.error("Preflight gagal", {
    pemeriksaan,
  });

  process.exitCode = 1;
} else {
  logger.info("Preflight berhasil", {
    nodeVersion: versiNode,
    port: env.PORT,
    build: "tersedia",
  });
}
