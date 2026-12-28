// Pertemuan 15: sinyal dikirim saat sebuah request masih diproses, request harus tetap dijawab
import { spawn } from "node:child_process";
import { once } from "node:events";
import { request } from "node:http";
import { setTimeout as tunggu } from "node:timers/promises";

const PORT = 3999;
const windows = process.platform === "win32";
const argumen = windows ? ["--import", "./scripts/pemicu-sinyal.mjs", "dist/server.js"] : ["dist/server.js"];
const server = spawn(process.execPath, argumen, {
  env: { ...process.env, PORT: String(PORT), LOG_LEVEL: "info" },
  stdio: ["ignore", "pipe", "inherit", "ipc"],
});

await new Promise((siap, gagal) => {
  server.once("exit", () => gagal(new Error("server gagal start, sudah npm run build?")));
  server.stdout.on("data", (data) => {
    process.stdout.write(data);
    if (String(data).includes("server berjalan")) siap();
  });
});

// Body dikirim setengah dulu supaya request masih berjalan saat sinyal datang
const body = JSON.stringify({ email: "tidakada@uji.test", password: "salah-password" });
const permintaan = request({
  host: "127.0.0.1", port: PORT, path: "/auth/login", method: "POST",
  headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body), Connection: "close" },
});
const jawaban = once(permintaan, "response").then(([r]) => { r.resume(); return r.statusCode; }, () => "tidak dijawab (koneksi terputus)");
permintaan.write(body.slice(0, 10));
await tunggu(300);

console.log(`[uji] kirim SIGTERM (${windows ? "dipicu lewat IPC karena Windows" : "sinyal sistem operasi"}), request belum selesai`);
const keluar = once(server, "exit");
if (windows) server.send("SIGTERM");
else server.kill("SIGTERM");
await tunggu(500);

permintaan.end(body.slice(10));
const status = await jawaban;

const [kode] = await keluar;
console.log(`[uji] hasil request yang sedang berjalan: ${status}, exit code server ${kode}`);
process.exitCode = status === 401 && kode === 0 ? 0 : 1;
