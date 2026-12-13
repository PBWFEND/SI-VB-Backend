import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { bacaKonfigurasi } from "../src/config/env.js";
import prisma from "../client.js";
import { loadOpenApiDocument } from "../src/utils/openapi-validator.js";

async function runPreflight() {
  const checks: Array<{ name: string; status: "PASS" | "WARN" | "FAIL"; detail: string }> = [];
  let hasFailure = false;

  // 1. Validasi seluruh variabel konfigurasi environment
  let config: ReturnType<typeof bacaKonfigurasi> | null = null;
  try {
    config = bacaKonfigurasi(false);
    checks.push({
      name: "Konfigurasi Environment",
      status: "PASS",
      detail: `NODE_ENV=${config.NODE_ENV}, PORT=${config.PORT}, LOG_LEVEL=${config.LOG_LEVEL}, CORS_ORIGIN=${config.CORS_ORIGIN.join(",")}, BATAS_TUTUP_MS=${config.BATAS_TUTUP_MS}`,
    });
  } catch (err) {
    hasFailure = true;
    checks.push({
      name: "Konfigurasi Environment",
      status: "FAIL",
      detail: err instanceof Error ? err.message : String(err),
    });
  }

  const nodeEnv = config?.NODE_ENV ?? process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";

  // 2. Pemeriksaan keamanan rahasia untuk production
  if (config) {
    if (isProduction && config.JWT_SECRET === "SECRET_ACAK_MILIK_SENDIRI") {
      hasFailure = true;
      checks.push({
        name: "Keamanan JWT_SECRET",
        status: "FAIL",
        detail: "JWT_SECRET masih menggunakan nilai contoh bawaan; wajib diganti di mode production",
      });
    } else {
      checks.push({
        name: "Keamanan JWT_SECRET",
        status: "PASS",
        detail: `Panjang JWT_SECRET ${config.JWT_SECRET.length} karakter`,
      });
    }
  }

  // 3. Pemeriksaan hasil build dist/server.js
  const distServerPath = path.resolve(process.cwd(), "dist", "server.js");
  const distExists = fs.existsSync(distServerPath);
  if (distExists) {
    checks.push({
      name: "Artefak Build (dist/server.js)",
      status: "PASS",
      detail: "dist/server.js tersedia dan siap dijalankan dengan 'npm start'",
    });
  } else if (isProduction) {
    hasFailure = true;
    checks.push({
      name: "Artefak Build (dist/server.js)",
      status: "FAIL",
      detail: "dist/server.js tidak ditemukan. Mode production mewajibkan hasil build TypeScript ('npm run build').",
    });
  } else {
    checks.push({
      name: "Artefak Build (dist/server.js)",
      status: "WARN",
      detail: `dist/server.js belum dibangun (diizinkan pada mode ${nodeEnv}; jalankan 'npm run build' untuk produksi)`,
    });
  }

  // 4. Pemeriksaan file OpenAPI
  try {
    const doc = loadOpenApiDocument();
    checks.push({
      name: "Spesifikasi OpenAPI",
      status: "PASS",
      detail: `openapi.yaml valid (OpenAPI ${doc.openapi}, ${Object.keys(doc.paths).length} path)`,
    });
  } catch (err) {
    hasFailure = true;
    checks.push({
      name: "Spesifikasi OpenAPI",
      status: "FAIL",
      detail: err instanceof Error ? err.message : String(err),
    });
  }

  // 5. Pemeriksaan koneksi database SQLite (dev.db)
  if (config) {
    const dbRelative = config.DATABASE_URL.replace(/^file:/, "");
    const dbPath = path.resolve(process.cwd(), dbRelative);
    if (!fs.existsSync(dbPath)) {
      hasFailure = true;
      checks.push({
        name: "Koneksi Database (dev.db)",
        status: "FAIL",
        detail: `File database tidak ditemukan pada ${dbPath}`,
      });
    } else {
      try {
        await prisma.$queryRawUnsafe("SELECT 1");
        checks.push({
          name: "Koneksi Database (dev.db)",
          status: "PASS",
          detail: `Terhubung ke ${config.DATABASE_URL} (${path.basename(dbPath)})`,
        });
      } catch (err) {
        hasFailure = true;
        checks.push({
          name: "Koneksi Database (dev.db)",
          status: "FAIL",
          detail: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }

  try {
    await prisma.$disconnect();
  } catch {
    // Abaikan error disconnect saat preflight gagal inisialisasi
  }

  console.log("============================================================");
  console.log(`[PREFLIGHT CHECK] Mode: ${nodeEnv}`);
  console.log("------------------------------------------------------------");
  for (const check of checks) {
    console.log(`[${check.status}] ${check.name}: ${check.detail}`);
  }
  console.log("============================================================");

  if (hasFailure) {
    console.error("[PREFLIGHT_FAILED] Pemeriksaan preflight gagal. Exit code: 1");
    process.exit(1);
  }

  console.log("[PREFLIGHT_OK] Seluruh pemeriksaan preflight terpenuhi. Exit code: 0");
  process.exit(0);
}

runPreflight().catch((err) => {
  console.error("[PREFLIGHT_ERROR]", err);
  process.exit(1);
});
