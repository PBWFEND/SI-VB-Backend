import { cocokSkema, type Skema } from "../docs/skema";
import { dokumenOpenAPI } from "../docs/openapi";

export type HasilKlien<T> =
  | { ok: true; status: number; data: T; requestId?: string }
  | { ok: false; status: number; error: string; requestId?: string };

const bangunUrl = (
  baseUrl: string,
  path: string,
  params?: Record<string, string | number>,
): string => {
  const url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  if (params) {
    for (const [kunci, nilai] of Object.entries(params)) {
      url.searchParams.set(kunci, String(nilai));
    }
  }
  return url.toString();
};

export class KlienBookspace {
  private readonly baseUrl: string;
  private readonly token?: string;

  constructor(baseUrl = "http://localhost:3014", token?: string) {
    this.baseUrl = baseUrl;
    this.token = token;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      Accept: "application/json",
    };
    if (this.token) {
      h.Authorization = `Bearer ${this.token}`;
    }
    return h;
  }

  async daftarBuku(filter?: {
    judul?: string;
    minStok?: number;
  }): Promise<HasilKlien<unknown>> {
    const query: Record<string, string | number> = {};
    if (filter?.judul) query.judul = filter.judul;
    if (filter?.minStok !== undefined) query.minStok = filter.minStok;

    const url = bangunUrl(this.baseUrl, "/api/buku", query);
    const res = await fetch(url, { headers: this.headers() });
    const requestId = res.headers.get("x-request-id") ?? undefined;
    const body = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          (body as { message?: string } | null)?.message ?? `HTTP ${res.status}`,
        requestId,
      };
    }

    const skema: Skema = { $ref: "#/components/schemas/ResponsDaftarBuku" };
    if (!cocokSkema(skema, body, dokumenOpenAPI.components.schemas)) {
      return {
        ok: false,
        status: res.status,
        error: "Response daftar buku tidak sesuai skema OpenAPI",
        requestId,
      };
    }

    return { ok: true, status: res.status, data: body, requestId };
  }

  async detailBuku(id: number): Promise<HasilKlien<unknown>> {
    const path = `/api/buku/${encodeURIComponent(String(id))}`;
    const url = bangunUrl(this.baseUrl, path);
    const res = await fetch(url, { headers: this.headers() });
    const requestId = res.headers.get("x-request-id") ?? undefined;
    const body = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          (body as { message?: string } | null)?.message ?? `HTTP ${res.status}`,
        requestId,
      };
    }

    const skema: Skema = { $ref: "#/components/schemas/ResponsBuku" };
    if (!cocokSkema(skema, body, dokumenOpenAPI.components.schemas)) {
      return {
        ok: false,
        status: res.status,
        error: "Response detail buku tidak sesuai skema OpenAPI",
        requestId,
      };
    }

    return { ok: true, status: res.status, data: body, requestId };
  }
}

async function jalankanDemo() {
  const baseUrl = process.env.API_BASE_URL ?? "http://localhost:3014";
  const token = process.env.TEST_AUTH_TOKEN;
  const klien = new KlienBookspace(baseUrl, token);

  const daftar = await klien.daftarBuku({ minStok: 0 });
  const detail = await klien.detailBuku(1);

  console.log(
    JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        daftar,
        detail,
      },
      null,
      2,
    ),
  );
}

const isMain =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes("client-demo");

if (isMain) {
  jalankanDemo().catch((err) => {
    console.error("Demo error:", err);
    process.exitCode = 1;
  });
}
