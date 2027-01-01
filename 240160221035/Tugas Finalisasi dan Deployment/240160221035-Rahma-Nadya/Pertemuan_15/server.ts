import "dotenv/config";
import app from "./app";
import { bacaKonfigurasi, KonfigurasiError, samarkanDatabaseUrl } from "./src/config/env";

let config;
try {
  config = bacaKonfigurasi();
} catch (err) {
  if (err instanceof KonfigurasiError) {
    console.error(JSON.stringify({
      waktu: new Date().toISOString(),
      tingkat: "error",
      pesan: "Konfigurasi tidak valid",
      masalah: err.masalah,
    }));
  } else {
    console.error(err);
  }
  process.exit(1);
}

const BATAS_TUTUP_MS = 10_000;
const server = app.listen(config.port, () => {
  console.log(JSON.stringify({
    waktu: new Date().toISOString(),
    tingkat: "info",
    pesan: "Server berjalan",
    lingkungan: config.lingkungan,
    port: config.port,
    databaseUrl: samarkanDatabaseUrl(config.databaseUrl),
  }));
});

const tutupServer = (sinyal: NodeJS.Signals): void => {
  console.log(JSON.stringify({
    waktu: new Date().toISOString(),
    tingkat: "info",
    pesan: "Menerima sinyal penghentian",
    sinyal,
  }));

  const paksa = setTimeout(() => {
    console.error("Batas waktu graceful shutdown habis, keluar paksa");
    process.exit(1);
  }, BATAS_TUTUP_MS);
  paksa.unref();

  server.close((galat) => {
    clearTimeout(paksa);
    if (galat !== undefined && galat !== null) {
      console.error("Gagal menutup server:", galat);
      process.exit(1);
    }
    process.exit(0);
  });
};

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);
