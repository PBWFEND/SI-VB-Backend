import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../app";

export interface TestServer {
  baseUrl: string;
  close: () => Promise<void>;
}

export async function startTestServer(): Promise<TestServer> {
  return new Promise((resolve, reject) => {
    const server: Server = app.listen(0, () => {
      const address = server.address() as AddressInfo | null;
      if (!address) {
        server.close();
        reject(new Error("Gagal mendapatkan port server test"));
        return;
      }

      resolve({
        baseUrl: `http://127.0.0.1:${address.port}`,
        close: () =>
          new Promise<void>((res, rej) => {
            server.close((err) => (err ? rej(err) : res()));
          }),
      });
    });

    server.on("error", reject);
  });
}