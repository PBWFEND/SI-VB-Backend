import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const isi = existsSync(".env") ? readFileSync(".env", "utf8") : "";

if (/^JWT_SECRET="?[^"\r\n]{32,}/m.test(isi)) {
  console.log("JWT_SECRET sudah ada, .env tidak diubah");
} else {
  const lain = isi.split(/\r?\n/).filter((baris) => baris && !/^JWT_(SECRET|EXPIRES_IN)=/.test(baris));
  lain.push(`JWT_SECRET="${randomBytes(32).toString("hex")}"`, 'JWT_EXPIRES_IN="15m"');
  writeFileSync(".env", lain.join("\n") + "\n");
  console.log("JWT_SECRET baru ditulis ke .env");
}
