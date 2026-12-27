import { once } from "node:events";
import type { Server } from "node:http";
import { app } from "../app.ts";
import { kosongkanToko } from "../src/service/buku.service.ts";

export const mulaiApp = async (): Promise<{ server: Server; baseUrl: string }> => {
  const server = app.listen(0);
  await once(server, "listening");
  const alamat = server.address();
  if (alamat === null || typeof alamat === "string") {
    throw new Error("Alamat server tidak valid");
  }
  return { server, baseUrl: `http://127.0.0.1:${alamat.port}` };
};

export const hentikanApp = async (server: Server): Promise<void> => {
  server.close();
  await once(server, "close");
};

export const bersihkanToko = (): void => {
  kosongkanToko();
};

export const jsonPost = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const kirim = async (baseUrl: string, path: string, init?: RequestInit): Promise<{
  status: number;
  headers: Headers;
  body: unknown;
}> => {
  const balasan = await fetch(`${baseUrl}${path}`, init);
  const teks = await balasan.text();
  let body: unknown = teks;
  try {
    body = JSON.parse(teks);
  } catch {
    // Biarkan body sebagai teks jika bukan JSON.
  }
  return { status: balasan.status, headers: balasan.headers, body };
};

export const sebagaiObjek = (nilai: unknown): Record<string, unknown> => {
  if (typeof nilai !== "object" || nilai === null) {
    throw new Error("Body bukan objek");
  }
  return nilai as Record<string, unknown>;
};